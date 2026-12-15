// A supported city. `aliases` holds alternative names (e.g. Bangalore).

export interface City {
    id: string
    name: string
    state: string
    aliases: string[]
}