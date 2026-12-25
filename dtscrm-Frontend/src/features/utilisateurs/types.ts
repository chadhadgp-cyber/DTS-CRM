export interface Role { name: string; icon: string; color: string; count: number; desc: string }
export interface User { nom: string; email: string; role: string; color: string; init: string; ventes: number; conn: string; online: boolean }
export interface Perm { label: string; admin: number; manager: number; agent: number; readonly: number }
export interface Activity { who: string; action: string; time: string; icon: string; color: string }
