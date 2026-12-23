/* Yuledle: twelve categories, thirty answers each, six at every length from 4 to 8.
   To add a category, append an entry with a new id. Saved progress is keyed by id, so never rename one.
   Optional notes are shown under the answer once a word is finished. */
CM_DATA.yuledle = [
  { id: 'trad', name: 'By the Book', hint: 'The traditional trimmings', icon: '🎄', words: `
    NOEL YULE STAR BELL GIFT TREE
    HOLLY ANGEL CAROL MERRY ELVES FROST
    TINSEL WREATH CANDLE BAUBLE SLEIGH RIBBON
    GARLAND PRESENT CHIMNEY CRACKER LANTERN HOLIDAY
    ORNAMENT STOCKING REINDEER YULETIDE DECEMBER WRAPPING` },
  { id: 'feast', name: 'The Groaning Board', hint: 'Food & drink', icon: '🍗', words: `
    PIES WINE NUTS PORT PEAS FIGS
    GRAVY ROAST CREAM SPICE GOOSE FUDGE
    TURKEY EGGNOG SPROUT TRIFLE BRANDY NUTMEG
    PUDDING PARSNIP CUSTARD STILTON STOLLEN SATSUMA
    CHESTNUT STUFFING MARZIPAN CINNAMON POTATOES LEFTOVER`, notes: { GRAVY: 'Flour, salt, a little red wine and a dollop of tomato sauce, if you’re Paul Kelly. Gravy Day is 21 December.' } },
  { id: 'oz', name: 'Dashing Through the Surf', hint: 'Christmas Down Under', icon: '🏖️', words: `
    SURF SAND ESKY POOL HEAT TOGS
    BEACH PRAWN MANGO THONG BONDI KOALA
    SUMMER CHERRY SUNTAN GUMNUT BARBIE COOLER
    PAVLOVA CRICKET SEAFOOD SANDALS WALLABY SEAGULL
    BARBECUE SUNBURNT KANGAROO BACKYARD SWIMMING SUNSHINE` },
  { id: 'team', name: 'The Sleigh Team', hint: 'Santa & his operation', icon: '🦌', words: `
    LIST NICE SACK SUIT BELT TOYS
    SANTA VIXEN COMET CUPID BEARD CLAUS
    DASHER DANCER DONNER HOHOHO ANTLER HOOVES
    PRANCER BLITZEN RUDOLPH NAUGHTY CARROTS ROOFTOP
    WORKSHOP DELIVERY WISHLIST NICHOLAS TOYMAKER WHISKERS` },
  { id: 'nakatomi', name: 'Yippee-Ki-Yule', hint: 'Die Hard', icon: '🏢', words: `
    HANS VENT ROOF LIMO VEST LAPD
    GLASS TOWER HEIST VAULT RADIO THIEF
    GRUBER POWELL ARGYLE WILLIS YIPPEE POLICE
    MCCLANE RICKMAN HOSTAGE HELIPAD TWINKIE GENNARO
    NAKATOMI BAREFOOT ELEVATOR SHOOTOUT FIREHOSE DETONATE`, notes: {
    VENT: 'How McClane gets about.',
    LIMO: 'Argyle spends most of the film in one.',
    VEST: 'White at the start.',
    LAPD: 'Sergeant Powell’s lot.',
    GENNARO: 'The surname Holly uses at work.',
    TWINKIE: 'Powell says they’re for his wife.',
    BAREFOOT: 'How McClane spends the party, on advice from a man on the plane.' } },
  { id: 'nightmare', name: 'What’s This?', hint: 'The Nightmare Before Christmas', icon: '🎃', words: `
    JACK ZERO LOCK BATS MOON BONE
    SALLY SHOCK OOGIE GHOST MAYOR WITCH
    BARREL BOOGIE SPIDER BURTON ELFMAN COFFIN
    PUMPKIN HAUNTED VAMPIRE MONSTER RAGDOLL COBWEBS
    SKELETON STITCHES GHOULISH WEREWOLF MISCHIEF CAULDRON` },
  { id: 'films', name: 'Now Showing', hint: 'Christmas films, from Bailey to Buddy', icon: '🎬', words: `
    MARV ZUZU BUZZ LOVE LAMP LOST
    BUDDY KEVIN GIZMO KLAUS POLAR JOVIE
    BAILEY MOGWAI CULKIN KERMIT BANDIT STRIPE
    KRINGLE MUPPETS MIRACLE EXPRESS RALPHIE FERRELL
    CLARENCE GREMLINS GRISWOLD SCROOGED MACAULAY ACTUALLY`, notes: {
    MARV: 'The taller Wet Bandit.',
    ZUZU: 'George Bailey’s little girl, whose petals end up in his pocket.',
    BUZZ: 'Kevin’s big brother. Keeps a tarantula.',
    LOVE: 'Actually, it’s a film.',
    LAMP: 'Shaped like a leg, and a major award, in A Christmas Story.',
    LOST: 'Kevin’s predicament in New York, in Home Alone 2.',
    BUDDY: 'Will Ferrell’s elf.',
    KEVIN: 'Eight years old and home alone.',
    GIZMO: 'The mogwai to keep dry.',
    KLAUS: 'The 2019 cartoon with the reluctant postman.',
    POLAR: 'The Express that runs to the North Pole.',
    JOVIE: 'The department-store elf who sings in the shower.',
    BAILEY: 'George, who finds out it’s a wonderful life.',
    MOGWAI: 'No bright light, no water, no food after midnight.',
    CULKIN: 'Macaulay, who played Kevin.',
    KERMIT: 'Bob Cratchit, in the Muppets’ Christmas Carol.',
    BANDIT: 'A Wet one, in Home Alone.',
    STRIPE: 'The gremlin with the white mohawk.',
    KRINGLE: 'Kris, on trial in Miracle on 34th Street.',
    MUPPETS: 'They did Dickens with Michael Caine in 1992.',
    MIRACLE: 'It happened on 34th Street.',
    EXPRESS: 'The Polar one has Tom Hanks in several of the seats.',
    RALPHIE: 'Wants an air rifle in A Christmas Story.',
    FERRELL: 'Will, in the yellow tights.',
    CLARENCE: 'The angel still waiting for his wings.',
    GREMLINS: 'The 1984 case against giving pets for Christmas.',
    GRISWOLD: 'Clark, owner of 25,000 fairy lights.',
    SCROOGED: 'Bill Murray as a mean TV boss, 1988.',
    MACAULAY: 'Culkin. His brother Kieran is in Home Alone too.',
    ACTUALLY: 'The second word of a Richard Curtis film.' } },
  { id: 'carols', name: 'Hark!', hint: 'Carols, songs & the people who sing them', icon: '🎶', words: `
    HARK SING KING DRUM WHAM BING
    NIGHT CHOIR HYMNS WHITE PEACE ORGAN
    SILENT JINGLE MARIAH CROSBY HERALD CHORUS
    TIDINGS DRUMMER COMFORT HARMONY REJOICE TRUMPET
    FAITHFUL GOODWILL MIDNIGHT HEAVENLY DINGDONG MELODIES` },
  { id: 'nativity', name: 'No Room at the Inn', hint: 'The Nativity', icon: '⭐', words: `
    MARY BABE GOLD MAGI LAMB CRIB
    MYRRH HEROD CAMEL SHEEP STRAW DAVID
    JOSEPH MANGER DONKEY STABLE CENSUS ORIENT
    GABRIEL MESSIAH INCENSE WORSHIP JOURNEY NEWBORN
    SHEPHERD NATIVITY MELCHIOR SWADDLED NAZARETH EPIPHANY` },
  { id: 'humbug', name: 'Bah, Humbug', hint: 'Dickens, the Grinch & other bedtime reading', icon: '📖', words: `
    TINY FRED SOOT WHOS MEAN PAST
    JACOB MISER HEART MOUSE JELLY STAVE
    MARLEY SPIRIT CHAINS CRUTCH HUMBUG GRINCH
    SCROOGE DICKENS CLATTER SNOWMAN SHADOWS SLUMBER
    EBENEZER CRATCHIT FEZZIWIG WHOVILLE KERCHIEF SHUTTERS`, notes: {
    SOOT: 'It’s all over St Nicholas’s clothes.',
    WHOS: 'They live in Whoville and like Christmas a lot.',
    HEART: 'The Grinch’s was two sizes too small.',
    MOUSE: 'Not stirring.',
    JELLY: 'St Nicholas’s belly shakes like a bowl of it.',
    STAVE: 'What Dickens called each chapter of A Christmas Carol.',
    CRUTCH: 'Tiny Tim’s.',
    CLATTER: 'What arose on the lawn.',
    KERCHIEF: 'Mamma’s bedtime headgear.',
    SHUTTERS: 'Torn open, in The Night Before Christmas.' } },
  { id: 'winter', name: 'Baby, It’s Cold Outside', hint: 'Winter weather & winter woollies', icon: '❄️', words: `
    SNOW COLD GALE SLED HAIL THAW
    IGLOO SCARF SKATE CHILL SLEET COCOA
    MITTEN ICICLE WINTER FLURRY FROZEN SKIING
    PENGUIN BLANKET SKATING ICEBERG GLACIER SNUGGLE
    BLIZZARD SNOWBALL TOBOGGAN FIREWOOD EARMUFFS SNOWDROP` },
  { id: 'world', name: 'Around the World', hint: 'Christmas customs abroad. The tricky one.', icon: '🌍', words: `
    GOAT CLOG BOOK OSLO ROME CAVA
    GLOGG GAVLE PAROL SAUNA NISSE TROLL
    BEFANA PINATA TURRON TAMALE SORREL PARANG
    KRAMPUS PANDORO LAPLAND PIEROGI BORSCHT MARKETS
    YULELADS JUNKANOO BIBINGKA BUNUELOS BISCOTTI HERRINGS`,
    notes: {
      GOAT: 'The straw Yule goat guards trees all over Scandinavia.',
      CLOG: 'Dutch children leave theirs out for Sinterklaas.',
      BOOK: 'Icelanders swap them on Christmas Eve and read through the night.',
      OSLO: 'Sends London a tree for Trafalgar Square every year.',
      ROME: 'The Pope’s Midnight Mass is in the country next door, which is inside it.',
      CAVA: 'What Spain pops at Christmas.',
      GLOGG: 'Nordic mulled wine, with almonds at the bottom.',
      GAVLE: 'The Swedish town whose giant straw goat keeps getting burnt down.',
      PAROL: 'The star-shaped lantern of a Filipino Christmas.',
      SAUNA: 'A Christmas Eve ritual in Finland.',
      NISSE: 'The Norwegian barn gnome. Leave him porridge, with butter.',
      TROLL: 'Iceland’s Yule Lads are the sons of one.',
      BEFANA: 'The broom-riding witch who brings Italian children presents at Epiphany.',
      PINATA: 'Broken open during the Mexican posadas.',
      TURRON: 'Spanish almond nougat.',
      TAMALE: 'Christmas Eve dinner across Mexico and Central America.',
      SORREL: 'The spiced hibiscus drink of a Jamaican Christmas.',
      PARANG: 'Trinidad’s Christmas music.',
      KRAMPUS: 'St Nicholas’s horned Alpine colleague, in charge of the naughty list.',
      PANDORO: 'Verona’s star-shaped rival to panettone.',
      LAPLAND: 'Santa’s official address, if you ask a Finn.',
      PIEROGI: 'One of the twelve dishes on a Polish Christmas Eve table.',
      BORSCHT: 'Beetroot soup that opens the Polish or Ukrainian Christmas Eve supper.',
      MARKETS: 'Germany and Austria are full of them from late November.',
      YULELADS: 'Iceland has thirteen, with names like Spoon-Licker and Door-Slammer.',
      JUNKANOO: 'The Boxing Day street parade of the Bahamas.',
      BIBINGKA: 'Filipino rice cake, eaten after dawn Mass.',
      BUNUELOS: 'Fried dough fritters found on Christmas tables from Colombia to Mexico.',
      BISCOTTI: 'Twice baked, from Italy.',
      HERRINGS: 'Pickled, for a Swedish or Polish Christmas.'
    } }
];
