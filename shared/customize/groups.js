// How palette colours are grouped in the panel. Flowers without an entry use the default groups.
export const GROUPS = {
  lily: [['Petals', /^(crimson|pink|pale|deep|nectar|backPink|backGreen|lilyPetal)/], ['Wilted petal', /^wilt/], ['Centre', /^lily(Yellow|Orange|Lime)/], ['Bud', /^lilyBud/], ['Stem and leaves', /^(stem|leaf)/], ['Threads', /^thread/]],
  tulip: [['Petals', /^(crimson|pink|pale|deep|indigo|gold|backPink|backGreen)$/], ['Wilted petal', /^wilt/], ['Stamens', /^tulipStamens/], ['Bud', /^bud/], ['Tepal hairs', /^tepal/], ['Leaves', /^leaf/]],
  'butterfly-lily': [['Petals', /^(crimson|pink|cobalt|cyanRim|pale|deep|backBlue|backGreen|petal)/], ['Wilted petal', /^wilt/], ['Centre', /^(nectar|lily)/], ['Bud', /^bud/], ['Leaves', /^leaf/], ['Glow', /^scene/], ['Butterfly colours', /^butterfly/]],
  default: [['Stem and leaves', /(stem|leaf)/i], ['Threads', /thread/i], ['Flower', /./]],
};
