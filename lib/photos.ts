// Photos provisoires, libres de droits (Unsplash). À remplacer par les photos de la maison.
// Chacune sert à un seul endroit du site.
const u = (id: string, w = 2000) => `https://images.unsplash.com/photo-${id}?w=${w}&q=85&fm=jpg&sat=-100`;

// Le Sud
export const ARCHE = u("1598903622658-8eaaa62576d7"); // pont Saint-Bénézet, Compagnons
export const PONT = u("1575205306702-fa3889f95529", 2400); // Avignon depuis le Rhône, Roelf Bruinsma
export const RUELLE = u("1570008439944-903108707396", 2400); // le palais des Papes en levant la tête, Jossuha Théophile
export const RADE = u("1703152792682-a1fe5f3dedb4", 2400); // Villefranche-sur-Mer, Antoine Contenseau
export const VILLEFRANCHE = u("1691084561816-a0adc4a399dd", 2400); // Mony Misheal
export const CALANQUE = u("1603107269124-dcba873ff7e7", 2400); // Lucas Naegeli
export const VICTOIRE = u("1685695236605-8291aac89ba6", 2400); // la Sainte-Victoire, Olivia Chaber
export const VILLAGE = u("1761289170379-c17c7853e6bc"); // Domenico Adornato
export const MER = u("1601723409541-82a67876889e", 2400); // David Vives
export const ECUME = u("1713885638072-21d02e23946f", 1600); // Igor Sporynin

// Le cinéma
export const PROJECTEUR = u("1478720568477-152d9b164e26", 2400); // Jeremy Yap
export const OBJECTIF = u("1694903631966-f0e5d06cd703", 2400); // Meizhi Lang
export const BOBINES = u("1568876694728-451bbf694b83", 2400); // Jason Dent
export const SALLE = u("1489599849927-2ee91cede3ba", 2400); // Felix Mooneeram
export const BOITES = u("1570385404967-fe4e1b48454b", 2400); // boîtes de pellicule, Eric Terrade

// L'horlogerie
export const LOUPE = u("1788125856697-04067c752525", 2400); // Vanishing Point Images
export const TOUR = u("1788125856799-20f4b0023947"); // Vanishing Point Images
export const TOURNEVIS = u("1789238959604-908d95334e96", 2400); // Ruben Caldera
export const HORLOGER = u("1649803091689-0e65c4e9581f"); // Matteo Vella
export const ETABLI = u("1741543591099-9b5b067241ac"); // Nik
export const ROUAGE = u("1731446451263-fc3881d4973d"); // Ruben Caldera
