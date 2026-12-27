/** À changer à chaque nouvel export des fichiers 3D : les téléphones gardent les anciens en mémoire. */
export const VERSION_3D = "10";
export const fichier3d = (nom: string) => `/3d/${nom}.glb?v=${VERSION_3D}`;
