export const dailyQuotes = [
  "🌸 Le vieux étang — Une grenouille y plonge, le bruit de l'eau.",
  "☀️ La lumière d'une bougie se transmet à une autre bougie — Crépuscule du printemps.",
  "🍃 Ce monde de rosée est un monde de rosée, et pourtant, et pourtant.",
  "🌺 Réveille-toi, papillon — Il est tard, nous avons des kilomètres à parcourir ensemble.",
  "💫 Dans la pâle lumière de la lune, le parfum des glycines vient de loin.",
  "🌸 J'écris, j'efface, je réécris — Une fleur de pavot s'épanouit.",
  "☀️ Les vagues blanches sur la baie : un panneau brisé qui claque dans le vent d'avril.",
  "🍃 Fleurs poussant haut, fleurissant vers le ciel, peignent des couleurs vibrantes.",
  "🌺 Le papillon se pose sur la fleur — un instant de paix.",
  "💫 Nuit d'hiver — le vent souffle fort dans les arbres nus.",
  "🌸 Pluie d'été — les grenouilles chantent fort dans les rizières.",
  "☀️ Lune d'automne — les feuilles tombent lentement dans le jardin.",
  "🍃 Matin d'hiver — la neige recouvre tout d'un manteau blanc.",
  "🌺 Brise du matin — les oiseaux chantent joyeusement dans les arbres.",
  "💫 Fleur de cerisier — les pétales tombent doucement sur le sol.",
  "🌸 Ruisseau clair — les pierres glissent sous l'eau dans le silence.",
  "☀️ Étoiles brillantes — la voie lactée s'étend dans le ciel nocturne.",
  "🍃 Feuilles d'automne — tourbillonnent dans le vent avant de se poser.",
  "🌺 Pluie de printemps — les fleurs s'épanouissent sous les gouttes.",
  "💫 Ciel d'été — les nuages flottent lentement dans l'azur.",
  "🌸 Nuit étoilée — le silence enveloppe tout dans la paix.",
  "☀️ Brume du matin — les montagnes se dessinent dans la lumière douce.",
  "🍃 Chant des oiseaux — les notes flottent dans l'air comme des plumes.",
  "🌺 Neige fondante — les ruisseaux commencent à couler sous la glace.",
  "💫 Vents d'hiver — les branches craquent sous la neige dans la forêt.",
  "🌸 Ciel d'automne — les nuages se forment en formes étranges.",
  "☀️ Fleur de lotus — s'épanouit lentement sur l'étang calme.",
  "🍃 Chute des feuilles — le vent les emporte dans la danse.",
  "🌺 Rivière tranquille — les poissons nagent paisiblement sous la surface.",
  "💫 Crépuscule — les couleurs du ciel changent avant la nuit."
];

export function getDailyQuote(date?: Date): string {
  const currentDate = date || new Date();
  const dayIndex = currentDate.getDate() % dailyQuotes.length;
  return dailyQuotes[dayIndex];
}
