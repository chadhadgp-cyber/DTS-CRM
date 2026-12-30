<?php

namespace App\Http\Controllers\Api;

use App\Enums\ClientStatus;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Client;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ClientController extends Controller
{
    /**
     * Liste des clients — scopée à l'agence de l'utilisateur.
     */
    public function index(Request $request)
    {
        $clients = $this->baseQuery($request)
            ->when($request->search, function ($q, $search) {
                $like = '%'.mb_strtolower($search).'%';
                $q->where(function ($q) use ($like) {
                    foreach (['first_name', 'last_name', 'email', 'phone', 'city'] as $col) {
                        $q->orWhereRaw("LOWER({$col}) LIKE ?", [$like]);
                    }
                });
            })
            ->when($request->status, fn ($q, $status) => $q->where('status', $status))
            ->when($request->type, fn ($q, $type) => $q->where('client_type', $type))
            ->when($request->agent_id, fn ($q, $id) => $q->where('user_id', $id))
            ->when($request->pill === 'vip', fn ($q) => $q->where('status', ClientStatus::Vip->value))
            ->when($request->pill === 'new', fn ($q) => $q->where('created_at', '>=', now()->startOfMonth()))
            ->when($request->pill === 'inactive', fn ($q) => $q->where('status', ClientStatus::Cancelled->value))
            ->when($request->pill === 'corporate', fn ($q) => $q->where('client_type', 'company'))
            ->latest()
            ->paginate($request->integer('per_page', 15));

        $clients->setCollection($clients->getCollection()->map->toPublicArray());

        return response()->json($clients);
    }

    /**
     * KPIs de la page clients.
     */
    public function stats(Request $request)
    {
        $base = $this->baseQuery($request);
        $total = (clone $base)->count();
        $vip = (clone $base)->where('status', ClientStatus::Vip->value)->count();
        $newThisMonth = (clone $base)->where('created_at', '>=', now()->startOfMonth())->count();
        $corporate = (clone $base)->where('client_type', 'company')->count();
        $cancelled = (clone $base)->where('status', ClientStatus::Cancelled->value)->count();

        return response()->json([
            'total' => $total,
            'vip' => $vip,
            'new_this_month' => $newThisMonth,
            'corporate' => $corporate,
            'cancelled' => $cancelled,
            // Fidélité : part des clients non annulés (provisoire, affinée avec les réservations)
            'loyalty_rate' => $total > 0 ? round((($total - $cancelled) / $total) * 100) : 0,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validatePayload($request);
        $validated['agence_id'] = $this->agencyId($request);
        $validated['created_by'] = $request->user()->id;
        $validated['status'] = $validated['status'] ?? ClientStatus::Prospect->value;

        $client = Client::create($validated);

        ActivityLog::record($request->user(), 'client.created', "a créé le client {$client->first_name} {$client->last_name}");

        return response()->json([
            'message' => 'Client créé avec succès.',
            'client' => $client->fresh()->toPublicArray(),
        ], 201);
    }

    public function show(Request $request, Client $client)
    {
        $this->authorizeSameAgence($request->user(), $client);

        return response()->json(['client' => $client->toPublicArray()]);
    }

    public function update(Request $request, Client $client)
    {
        $this->authorizeSameAgence($request->user(), $client);
        $validated = $this->validatePayload($request, $client->id);

        $client->fill($validated)->save();

        ActivityLog::record($request->user(), 'client.updated', "a modifié le client {$client->first_name} {$client->last_name}");

        return response()->json([
            'message' => 'Client mis à jour avec succès.',
            'client' => $client->fresh()->toPublicArray(),
        ]);
    }

    public function destroy(Request $request, Client $client)
    {
        $this->authorizeSameAgence($request->user(), $client);

        $name = "{$client->first_name} {$client->last_name}";
        $client->delete(); // soft delete

        ActivityLog::record($request->user(), 'client.deleted', "a supprimé le client {$name}");

        return response()->json(['message' => 'Client supprimé avec succès.']);
    }

    /**
     * Étape 1-3 de l'import : upload du fichier → colonnes + aperçu mappé + doublons.
     */
    public function importPreview(Request $request)
    {
        $request->validate([
            'file' => ['required', 'file', 'max:10240'],
            'mapping' => ['nullable', 'array'],
            'mapping.*' => ['nullable', 'string'],
        ]);

        $rows = $this->parseFile($request->file('file'));
        if (empty($rows)) {
            throw ValidationException::withMessages(['file' => ['Le fichier ne contient aucune donnée.']]);
        }

        $header = array_shift($rows);
        $columns = array_map(fn ($h) => trim((string) $h), $header);

        $fieldKeys = array_keys(self::FIELD_LABELS);
        $mapping = [];
        $customMapping = $request->input('mapping', []);
        foreach ($columns as $i => $col) {
            $mapping[$i] = $customMapping[$i] ?? $this->guessField($col, $fieldKeys, $i);
        }

        // Aperçu : 50 premières lignes mappées + détection doublons
        $preview = [];
        $emails = [];
        $phones = [];
        foreach (array_slice($rows, 0, 50) as $row) {
            $mapped = $this->mapRow($row, $mapping);
            $emails[] = $mapped['email'];
            $phones[] = $mapped['phone'];
            $preview[] = $mapped + [
                'duplicate' => $this->isDuplicate($request->user(), $mapped),
            ];
        }

        $existingEmails = $this->existingValues($request->user(), 'email', array_filter($emails));
        $existingPhones = $this->existingValues($request->user(), 'phone', array_filter($phones));

        return response()->json([
            'columns' => $columns,
            'mapping' => $mapping,
            'fields' => self::FIELD_LABELS,
            'preview' => $preview,
            'total_rows' => count($rows),
            'duplicates_in_db' => [
                'emails' => $existingEmails,
                'phones' => $existingPhones,
            ],
        ]);
    }

    /**
     * Étape 4 : import du fichier avec le mapping validé côté client.
     */
    public function importCommit(Request $request)
    {
        $request->validate([
            'file' => ['required', 'file', 'max:10240'],
            'mapping' => ['required', 'array'],
            'mapping.*' => ['nullable', 'string'],
        ]);

        $rows = $this->parseFile($request->file('file'));
        if (empty($rows)) {
            throw ValidationException::withMessages(['file' => ['Le fichier ne contient aucune donnée.']]);
        }

        $header = array_shift($rows);
        $columns = array_map(fn ($h) => trim((string) $h), $header);

        // mapping : index de colonne => champ CRM (envoyé par le frontend)
        $mapping = [];
        foreach ($request->input('mapping') as $i => $field) {
            if ($field && in_array($field, array_keys(self::FIELD_LABELS), true)) {
                $mapping[(int) $i] = $field;
            }
        }
        // Sécurité : le mapping doit couvrir les colonnes du fichier
        foreach (array_keys($columns) as $i) {
            $mapping[$i] ??= $this->guessField($columns[$i] ?? '', array_keys(self::FIELD_LABELS), $i);
        }

        $user = $request->user();
        $created = 0;
        $skipped = 0;
        $errors = [];

        foreach ($rows as $i => $row) {
            $data = $this->sanitizeRow($this->mapRow($row, $mapping));
            $line = $i + 2; // +1 header, +1 base 1

            if (empty($data['first_name']) || empty($data['last_name'])) {
                $errors[] = "Ligne {$line} : prénom et nom requis — ignorée.";
                $skipped++;

                continue;
            }
            if (empty($data['email']) && empty($data['phone'])) {
                $errors[] = "Ligne {$line} : email ou téléphone requis — ignorée.";
                $skipped++;

                continue;
            }
            if ($this->isDuplicate($user, $data)) {
                $skipped++;

                continue;
            }

            Client::create($data + [
                'agence_id' => $this->agencyId($request),
                'created_by' => $user->id,
            ]);
            $created++;
        }

        ActivityLog::record($user, 'client.imported', "a importé {$created} client(s) ({$skipped} ignoré(s))");

        return response()->json([
            'message' => 'Import terminé.',
            'created' => $created,
            'skipped' => $skipped,
            'errors' => $errors,
        ]);
    }

    /* ------------------------------------------------------------------ */

    private const FIELD_LABELS = [
        'first_name' => 'Prénom',
        'last_name' => 'Nom',
        'email' => 'Email',
        'phone' => 'Téléphone',
        'city' => 'Ville',
        'favorite_destination' => 'Destination',
        'status' => 'Statut',
        'notes' => 'Notes',
    ];

    private function baseQuery(Request $request)
    {
        $user = $request->user();

        return Client::query()
            ->with('agent:id,name')
            ->when(! $user->isSuperAdmin(), fn ($q) => $q->where('agence_id', $user->agence_id))
            ->when($user->isSuperAdmin() && $request->agence_id, fn ($q, $id) => $q->where('agence_id', $id));
    }

    private function agencyId(Request $request): int
    {
        $user = $request->user();

        return $user->isSuperAdmin() && request()->input('agence_id')
            ? (int) request()->input('agence_id')
            : $user->agence_id;
    }

    private function validatePayload(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'birth_date' => ['nullable', 'date'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'country' => ['nullable', 'string', 'max:100'],
            'client_type' => ['nullable', Rule::in(['individual', 'company'])],
            'company_name' => ['nullable', 'string', 'max:255'],
            'favorite_destination' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::enum(ClientStatus::class)],
            'notes' => ['nullable', 'string', 'max:5000'],
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
            'source' => ['nullable', 'string', 'max:100'],
            'utm_source' => ['nullable', 'string', 'max:100'],
            'utm_medium' => ['nullable', 'string', 'max:100'],
            'utm_campaign' => ['nullable', 'string', 'max:100'],
            'utm_term' => ['nullable', 'string', 'max:100'],
            'utm_content' => ['nullable', 'string', 'max:255'],
            'marketing_consent' => ['nullable', 'boolean'],
        ]);
    }

    private function authorizeSameAgence(User $actor, Client $client): void
    {
        if (! $actor->isSuperAdmin() && $client->agence_id !== $actor->agence_id) {
            throw ValidationException::withMessages([
                'client' => ['Ce client appartient à une autre agence.'],
            ]);
        }
    }

    /**
     * Parse un fichier CSV ou Excel en tableau de lignes (assoc index => valeurs).
     */
    private function parseFile(UploadedFile $file): array
    {
        $ext = strtolower($file->getClientOriginalExtension());

        $rows = match ($ext) {
            'xlsx' => $this->parseXlsx($file->getRealPath()),
            'xls' => throw ValidationException::withMessages([
                'file' => ['Le format .xls (Excel 97-2003) n\'est pas supporté. Enregistrez en .xlsx ou .csv.'],
            ]),
            'vcf', 'vcard' => $this->parseVcard(file_get_contents($file->getRealPath())),
            'json' => $this->parseJson(file_get_contents($file->getRealPath())),
            default => $this->parseDelimited($file->getRealPath()),
        };

        return $rows;
    }

    /**
     * CSV / texte délimité (CSV, exports Google Contacts, Odoo, Dolibarr).
     */
    private function parseDelimited(string $path): array
    {
        $content = file_get_contents($path);
        $content = $this->normalizeEncoding($content);
        $firstLine = strtok($content, "\n") ?: '';
        $delim = substr_count($firstLine, ';') > substr_count($firstLine, ',') ? ';' : ',';

        $rows = [];
        $handle = fopen('php://temp', 'r+');
        fwrite($handle, $content);
        rewind($handle);
        while (($row = fgetcsv($handle, 0, $delim)) !== false) {
            $rows[] = array_map(fn ($v) => trim((string) $v), $row);
        }
        fclose($handle);

        // Ignore les lignes vides
        return array_values(array_filter($rows, fn ($r) => count(array_filter($r, fn ($v) => $v !== '')) > 0));
    }

    /**
     * Parse un fichier vCard (.vcf) en lignes tabulaires.
     * Colonnes produites : Prénom, Nom, Email, Téléphone, Ville, Notes.
     */
    private function parseVcard(string $content): array
    {
        $content = $this->normalizeEncoding($content);
        // Déplie les lignes (continuation = ligne commençant par espace/tab)
        $content = preg_replace('/\r?\n[ \t]/', '', $content);

        $cards = preg_split('/BEGIN:VCARD/i', $content);
        $rows = [];

        foreach (array_slice($cards, 1) as $card) {
            $fields = [];
            foreach (preg_split('/\r?\n/', $card) as $line) {
                $line = trim($line);
                if ($line === '' || str_starts_with(strtoupper($line), 'END:VCARD')) {
                    continue;
                }
                if (! str_contains($line, ':')) {
                    continue;
                }
                [$key, $value] = explode(':', $line, 2);
                $key = strtoupper(strtok($key, ';')); // ignorer les params (TYPE=HOME…)
                $fields[$key][] = trim($value);
            }

            // N = Family;Given;Additional;Prefix;Suffix
            $firstName = $lastName = '';
            if (! empty($fields['N'][0])) {
                $parts = explode(';', $fields['N'][0]);
                $lastName = trim($parts[0] ?? '');
                $firstName = trim($parts[1] ?? '');
            }
            if (($firstName === '' && $lastName === '') && ! empty($fields['FN'][0])) {
                $fn = trim($fields['FN'][0]);
                $firstName = $fn;
            }

            $rows[] = [
                $firstName,
                $lastName,
                $fields['EMAIL'][0] ?? '',
                $fields['TEL'][0] ?? '',
                $this->vcardCity($fields),
                implode(' ', $fields['NOTE'] ?? []),
            ];
        }

        if (empty($rows)) {
            return [];
        }

        array_unshift($rows, ['Prénom', 'Nom', 'Email', 'Téléphone', 'Ville', 'Notes']);

        return $rows;
    }

    private function vcardCity(array $fields): string
    {
        // ADR = PO box;extended;street;locality;region;postal;country
        foreach ($fields['ADR'] ?? [] as $adr) {
            $parts = explode(';', $adr);
            $locality = trim($parts[3] ?? '');
            if ($locality !== '') {
                return $locality;
            }
        }

        return '';
    }

    /**
     * Parse un export JSON (array d'objets ou objet {contacts: [...]}) en lignes.
     */
    private function parseJson(string $content): array
    {
        $content = $this->normalizeEncoding($content);
        $data = json_decode($content, true);

        if (! is_array($data)) {
            throw ValidationException::withMessages(['file' => ['JSON invalide ou non supporté.']]);
        }
        // Déballer { contacts: [...] } ou similaire
        if (isset($data[0]) === false) {
            foreach ($data as $v) {
                if (is_array($v) && isset($v[0]) && is_array($v[0])) {
                    $data = $v;
                    break;
                }
            }
        }

        // Liste d'objets → colonnes = union des clés
        $records = array_values(array_filter($data, 'is_array'));
        if (empty($records)) {
            return [];
        }

        $columns = [];
        foreach ($records as $r) {
            foreach (array_keys($r) as $k) {
                $columns[$k] = true;
            }
        }
        $columns = array_keys($columns);

        $rows = [array_map(fn ($c) => (string) $c, $columns)];
        foreach ($records as $r) {
            $rows[] = array_map(fn ($c) => is_scalar($r[$c] ?? null) ? trim((string) $r[$c]) : '', $columns);
        }

        return $rows;
    }

    /**
     * Convertit le contenu du fichier en UTF-8 valide.
     * Gère les BOM UTF-8/UTF-16 et les exports Windows (Windows-1252).
     */
    private function normalizeEncoding(string $content): string
    {
        // UTF-16 LE/BE (BOM respectif)
        if (str_starts_with($content, "\xFF\xFE")) {
            return mb_convert_encoding(substr($content, 2), 'UTF-8', 'UTF-16LE');
        }
        if (str_starts_with($content, "\xFE\xFF")) {
            return mb_convert_encoding(substr($content, 2), 'UTF-8', 'UTF-16BE');
        }
        // UTF-8 avec BOM
        if (str_starts_with($content, "\xEF\xBB\xBF")) {
            $content = substr($content, 3);
        }
        // Déjà UTF-8 valide ?
        if (mb_check_encoding($content, 'UTF-8')) {
            return $content;
        }

        // Export Excel/Windows : Windows-1252 (superset de ISO-8859-1)
        return mb_convert_encoding($content, 'UTF-8', 'Windows-1252');
    }

    /**
     * Lecteur XLSX minimal (sans dépendance) : sharedStrings + première feuille.
     */
    private function parseXlsx(string $path): array
    {
        $zip = new \ZipArchive;
        if ($zip->open($path) !== true) {
            throw ValidationException::withMessages(['file' => ['Fichier Excel illisible.']]);
        }

        // sharedStrings
        $shared = [];
        $sst = $zip->getFromName('xl/sharedStrings.xml');
        if ($sst) {
            $xml = new \SimpleXMLElement($sst);
            $xml->registerXPathNamespace('m', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main');
            foreach ($xml->xpath('//m:si') as $si) {
                $text = '';
                foreach ($si->xpath('.//m:t') as $t) {
                    $text .= (string) $t;
                }
                $shared[] = $text;
            }
        }

        // Première feuille de calcul
        $sheetName = 'xl/worksheets/sheet1.xml';
        if ($zip->locateName($sheetName) === false) {
            for ($i = 0; $i < $zip->numFiles; $i++) {
                $name = $zip->getNameIndex($i);
                if (str_starts_with($name, 'xl/worksheets/') && str_ends_with($name, '.xml')) {
                    $sheetName = $name;
                    break;
                }
            }
        }
        $sheet = $zip->getFromName($sheetName);
        $zip->close();
        if (! $sheet) {
            throw ValidationException::withMessages(['file' => ['Feuille de calcul introuvable dans le fichier.']]);
        }

        $xml = new \SimpleXMLElement($sheet);
        $xml->registerXPathNamespace('m', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main');

        $rows = [];
        foreach ($xml->xpath('//m:sheetData/m:row') as $row) {
            $cells = [];
            foreach ($row->xpath('./m:c') as $c) {
                $ref = (string) $c['r'];           // ex: "B12"
                $colIndex = $this->columnIndex($ref);
                $type = (string) $c['t'];
                $value = '';
                if ($type === 's') {
                    $idx = (int) ($c->v ?? 0);
                    $value = $shared[$idx] ?? '';
                } elseif ($type === 'inlineStr') {
                    $value = '';
                    foreach ($c->xpath('.//m:t') as $t) {
                        $value .= (string) $t;
                    }
                } else {
                    $value = (string) ($c->v ?? '');
                }
                $cells[$colIndex] = trim($value);
            }
            if ($cells) {
                ksort($cells);
                $max = max(array_keys($cells));
                $line = [];
                for ($i = 0; $i <= $max; $i++) {
                    $line[] = $cells[$i] ?? '';
                }
                $rows[] = $line;
            }
        }

        return array_values(array_filter($rows, fn ($r) => count(array_filter($r, fn ($v) => $v !== '')) > 0));
    }

    /** "BC12" → 1 (index de colonne base 0) */
    private function columnIndex(string $cellRef): int
    {
        $letters = preg_replace('/[^A-Z]/i', '', $cellRef);
        $index = 0;
        foreach (str_split(strtoupper($letters)) as $ch) {
            $index = $index * 26 + (ord($ch) - 64);
        }

        return $index - 1;
    }

    private function guessField(string $column, array $fieldKeys, int $index = 0): string
    {
        $c = mb_strtolower(trim($column));
        $c = strtr($c, ['é' => 'e', 'è' => 'e', 'ê' => 'e', 'à' => 'a', 'ç' => 'c', 'ù' => 'u', 'ô' => 'o']);

        // Colonnes explicitement ignorées (Google Contacts, Odoo…)
        if (preg_match('/organization|company|societe|adresse|address|title|titre|department|service/', $c)) {
            return '';
        }

        return match (true) {
            str_contains($c, 'mail') => 'email',
            str_contains($c, 'tel') || str_contains($c, 'phone') || str_contains($c, 'mobile')
                || str_contains($c, 'portable') || str_contains($c, 'gsm') => 'phone',
            str_contains($c, 'prenom') || str_contains($c, 'first') || str_contains($c, 'given') => 'first_name',
            str_contains($c, 'nom') && ! str_contains($c, 'prenom') || str_contains($c, 'last') || str_contains($c, 'family') => 'last_name',
            str_contains($c, 'ville') || str_contains($c, 'city') => 'city',
            str_contains($c, 'dest') => 'favorite_destination',
            str_contains($c, 'statut') || str_contains($c, 'status') => 'status',
            str_contains($c, 'note') || str_contains($c, 'comment') => 'notes',
            // Fallback : seule la première colonne est présumée être le prénom,
            // les autres colonnes non reconnues sont ignorées
            $index === 0 => 'first_name',
            default => '',
        };
    }

    private function mapRow(array $row, array $mapping): array
    {
        $out = [];
        foreach (self::FIELD_LABELS as $field => $_) {
            $out[$field] = '';
        }
        foreach ($mapping as $i => $field) {
            if ($field && isset($out[$field])) {
                $v = trim((string) ($row[$i] ?? ''));
                $out[$field] = mb_check_encoding($v, 'UTF-8')
                    ? $v
                    : mb_convert_encoding($v, 'UTF-8', 'Windows-1252');
            }
        }

        return $out;
    }

    private function sanitizeRow(array $row): array
    {
        $data = [
            'first_name' => trim((string) ($row['first_name'] ?? '')),
            'last_name' => trim((string) ($row['last_name'] ?? '')),
            'email' => trim((string) ($row['email'] ?? '')) ?: null,
            'phone' => trim((string) ($row['phone'] ?? '')) ?: null,
            'city' => trim((string) ($row['city'] ?? '')) ?: null,
            'favorite_destination' => trim((string) ($row['favorite_destination'] ?? '')) ?: null,
            'status' => trim((string) ($row['status'] ?? '')) ?: null,
            'notes' => trim((string) ($row['notes'] ?? '')) ?: null,
        ];

        // Statut : accepte la valeur enum ou le libellé français
        if ($data['status']) {
            $status = ClientStatus::tryFrom($data['status'])
                ?? collect(ClientStatus::cases())->first(fn ($s) => $s->label() === $data['status']);
            $data['status'] = $status?->value ?? ClientStatus::Prospect->value;
        } else {
            $data['status'] = ClientStatus::Prospect->value;
        }

        if ($data['email'] && filter_var($data['email'], FILTER_VALIDATE_EMAIL) === false) {
            $data['email'] = null;
        }

        return array_filter($data, fn ($v) => $v !== null && $v !== '');
    }

    private function isDuplicate(User $user, array $data): bool
    {
        $agencyId = $user->agence_id;

        return Client::where('agence_id', $agencyId)
            ->where(function ($q) use ($data) {
                if (! empty($data['email'])) {
                    $q->orWhere('email', $data['email']);
                }
                if (! empty($data['phone'])) {
                    $q->orWhere('phone', $data['phone']);
                }
            })
            ->exists();
    }

    private function existingValues(User $user, string $column, array $values): array
    {
        if (empty($values)) {
            return [];
        }

        return Client::where('agence_id', $user->agence_id)
            ->whereIn($column, $values)
            ->pluck($column)
            ->all();
    }
}
