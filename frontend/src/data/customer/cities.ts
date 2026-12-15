// Legacy frontend demo data from before the backend API existed. The app no
// longer imports this module (live data comes from src/services); it is
// kept as reference sample data only.

import type { City } from '../../types/customer/city'

export type { City } from '../../types/customer/city'

export const cities: City[] = [
    {
        id: 'mumbai',
        name: 'Mumbai',
        state: 'Maharashtra',
        aliases: ['Bombay'],
    },
    {
        id: 'delhi',
        name: 'Delhi',
        state: 'Delhi',
        aliases: ['New Delhi'],
    },
    {
        id: 'bengaluru',
        name: 'Bengaluru',
        state: 'Karnataka',
        aliases: ['Bangalore'],
    },
    {
        id: 'chennai',
        name: 'Chennai',
        state: 'Tamil Nadu',
        aliases: ['Madras'],
    },
    {
        id: 'hyderabad',
        name: 'Hyderabad',
        state: 'Telangana',
        aliases: [],
    },
    {
        id: 'kolkata',
        name: 'Kolkata',
        state: 'West Bengal',
        aliases: ['Calcutta'],
    },
    {
        id: 'pune',
        name: 'Pune',
        state: 'Maharashtra',
        aliases: [],
    },
    {
        id: 'ahmedabad',
        name: 'Ahmedabad',
        state: 'Gujarat',
        aliases: [],
    },
]

export function findSupportedCity(
    cityName: string
): City | undefined {
    const normalizedName = cityName.trim().toLowerCase()

    return cities.find((city) =>
        [city.name, ...city.aliases].some(
            (name) => name.toLowerCase() === normalizedName
        )
    )
}