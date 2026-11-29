/* Original SVG artwork. Each species supplies its own silhouette and colors. */
const monsterGroups = [
  { category: '獣', species: [
    ['ember-fox','ホムラギツネ', `
      <path class="coat" d="M72 70Q83 39 113 40Q104 48 119 48Q118 75 92 82L73 83Z"/>
      <path class="mark" d="M100 45L113 40Q105 50 119 48L114 61L104 57L99 60Z"/>
      <path class="shade" d="M43 65Q63 56 86 71L96 89H79L74 81H54L48 90H33Z"/>
      <path class="coat" d="M19 48L17 24L37 38L56 24L57 51L67 62L47 76L28 73L13 62Z"/>
      <path class="mark" d="M14 62L29 54L39 62L51 53L65 62L46 75H28Z"/>
      <path class="ink" d="M24 52L30 54M44 54L50 51"/><circle class="ink" cx="37" cy="64" r="2"/>
    `],
    ['tide-otter','シオラッコ', `
      <path class="shade" d="M81 78Q103 64 116 70Q110 92 86 92Z"/>
      <ellipse class="coat" cx="65" cy="68" rx="29" ry="26"/>
      <path class="mark" d="M49 75Q56 57 78 61Q89 77 75 91H48Z"/>
      <circle class="shade" cx="24" cy="35" r="9"/><circle class="shade" cx="56" cy="31" r="9"/>
      <ellipse class="coat" cx="40" cy="47" rx="24" ry="18"/>
      <path class="mark" d="M24 50Q32 42 40 48Q52 42 57 50Q53 61 40 62Q27 61 24 50Z"/>
      <path class="mark" d="M59 70Q61 56 73 54Q83 59 84 69Q75 76 59 70Z"/>
      <path class="ink" d="M31 44h1m15 0h1m-9 9h2M69 67l3-7l4 7"/>
    `],
    ['dune-hare','スナミミ', `
      <path class="coat" d="M44 57Q24 39 21 10Q49 21 56 48M58 48Q61 18 83 10Q86 37 73 56"/>
      <path class="mark" d="M32 24Q45 35 48 45M73 25Q67 34 66 44"/>
      <circle class="mark" cx="92" cy="66" r="10"/>
      <path class="shade" d="M51 61Q80 55 91 84L104 89Q104 96 80 96L44 95L33 89Z"/>
      <path class="coat" d="M29 63Q33 46 53 44Q71 47 76 66Q68 83 49 80Q33 78 29 63Z"/>
      <path class="ink" d="M39 61h2m16 0h2M46 70q3 4 6 0"/>
    `],
    ['cloud-yak','クモツノ', `
      <path class="mark" d="M33 46Q15 41 11 23Q29 29 43 28M79 33Q101 33 112 16Q113 40 91 50"/>
      <path class="shade" d="M28 76L27 92H41L47 81M75 80L77 93H93V77"/>
      <path class="coat" d="M18 67Q12 51 25 43Q22 30 42 32Q47 19 62 28Q74 22 84 35Q102 32 105 48Q116 57 103 69L106 83L94 79L87 87L74 82L63 87L48 82L37 86L25 79L16 80Z"/>
      <path class="mark" d="M36 59Q51 55 65 61L63 72Q48 79 36 69Z"/>
      <path class="ink" d="M35 53h2m22 0h2M43 66h2m9 0h2"/>
    `],
    ['moss-boar','コケイノシシ', `
      <path class="shade" d="M42 76L43 94H56L59 80M83 77L87 95H101L101 73"/>
      <path class="coat" d="M12 64L27 61Q29 46 48 41L47 27L67 39Q105 34 112 62L117 66L109 78Q85 89 51 84L32 77L15 78Z"/>
      <path class="mark" d="M29 74Q24 64 33 58Q31 74 44 72Q39 83 29 74Z"/>
      <path class="mark" d="M67 41Q71 25 88 24Q86 37 75 43Q92 29 102 39Q93 50 78 49Z"/>
      <path class="ink" d="M44 59l6-2M18 67l2 3"/>
    `]
  ] },
  { category: '虫', species: [
    ['lantern-moth','ヒトモシガ', `
      <path class="coat" d="M59 62Q26 60 8 24Q29 13 52 32L62 48L75 30Q102 13 121 23Q102 61 71 63L86 83Q80 96 65 84Q52 98 38 85Z"/>
      <path class="mark" d="M18 27Q35 26 47 43Q29 42 18 27ZM111 27Q93 25 80 43Q99 43 111 27Z"/>
      <ellipse class="shade" cx="64" cy="64" rx="10" ry="23"/><circle class="mark" cx="64" cy="46" r="10"/>
      <path class="ink" d="M58 40Q48 29 43 29M70 40Q79 28 85 28M61 46h1m5 0h1"/>
    `],
    ['helm-beetle','カブトヨロイ', `
      <path class="ink" d="M34 49L17 41L12 31M31 62L14 65L10 75M40 78L24 90H16M94 49L111 41L116 31M97 62L114 65L118 75M90 78L105 90H113"/>
      <path class="shade" d="M49 42L44 25L62 31L65 12L73 19L71 36L80 29L79 44Z"/>
      <path class="coat" d="M30 61Q31 33 64 35Q98 33 99 61Q97 90 64 94Q31 88 30 61Z"/>
      <path class="mark" d="M35 55Q44 37 64 40Q86 38 94 55Q64 67 35 55Z"/>
      <path class="ink" d="M64 61v32M45 54h2m34 0h2"/>
    `],
    ['kite-dragonfly','カゼトンボ', `
      <path class="mark" d="M56 47L11 20Q0 24 12 36L54 60L13 58Q7 65 16 70L57 66M72 47L117 20Q128 24 116 36L74 60L115 58Q121 65 112 70L71 66"/>
      <path class="coat" d="M52 55L55 80L65 97L73 87L77 55Z"/>
      <path class="ink" d="M57 72l17 1M60 82l11 1"/>
      <path class="shade" d="M43 40Q45 24 64 33Q83 25 86 42Q87 59 64 61Q41 58 43 40Z"/>
      <ellipse class="eye" cx="54" cy="44" rx="6" ry="8"/><ellipse class="eye" cx="75" cy="44" rx="6" ry="8"/>
    `],
    ['drum-cicada','タイコゼミ', `
      <path class="ink" d="M45 46L28 35L18 37M43 58L24 58L14 69M83 45L100 34L111 38M86 58H104L115 70"/>
      <path class="coat" d="M36 56Q38 28 64 26Q91 28 93 55Q89 82 64 96Q40 84 36 56Z"/>
      <path class="mark" d="M42 51Q59 49 61 64L55 87Q36 78 34 63Z M86 51Q69 49 67 64L73 87Q92 78 94 63Z"/>
      <circle class="shade" cx="64" cy="44" r="13"/><path class="mark" d="M59 45l5-6l5 6l-5 5Z"/>
      <circle class="eye" cx="48" cy="37" r="4"/><circle class="eye" cx="80" cy="37" r="4"/>
    `],
    ['ember-ant','ヒバナアリ', `
      <path class="ink" d="M42 53L28 39L32 29M30 51L17 43L11 48M56 71L39 84L31 84M65 76L57 93H48M77 74L89 90H97"/>
      <path class="coat" d="M73 64Q79 44 101 44L96 36Q123 45 120 65Q117 87 95 85Q77 83 73 64Z"/>
      <path class="mark" d="M93 50Q103 45 113 56Q102 58 101 72Q94 70 93 50Z"/>
      <ellipse class="shade" cx="61" cy="68" rx="18" ry="13"/><circle class="coat" cx="35" cy="65" r="19"/>
      <path class="mark" d="M22 69L10 63L14 75L23 78Z"/><path class="ink" d="M34 60l6 3"/>
    `]
  ] },
  { category: '植物', species: [
    ['lotus-toad','ハスガエル', `
      <path class="mark" d="M64 49Q41 49 29 31Q48 24 57 32Q52 18 64 10Q76 21 72 32Q81 23 101 30Q89 48 64 49Z"/>
      <path class="shade" d="M39 65L20 72L14 90H45M89 65L109 72L115 90H83"/>
      <path class="coat" d="M25 66Q24 51 40 49Q46 51 51 56Q64 51 76 56Q83 47 91 50Q104 54 102 69Q98 90 63 91Q31 88 25 66Z"/>
      <path class="ink" d="M37 61h3m48 0h3M51 75q13 7 26 0"/>
    `],
    ['pitcher-maw','ツボカブリ', `
      <path class="shade" d="M59 77Q57 57 25 53Q26 72 51 84M68 86Q72 69 103 65Q100 86 70 89"/>
      <path class="coat" d="M42 46Q42 75 59 92Q76 104 88 81Q94 67 86 47Z"/>
      <path class="mark" d="M45 36Q49 13 78 17Q94 19 99 31Q76 30 62 44Z"/>
      <ellipse class="shade" cx="65" cy="47" rx="27" ry="9"/>
      <path class="mark" d="M45 47l7 10l6-8m12 1l7 8l8-11"/>
      <path class="ink" d="M59 74h2m14 0h2"/>
    `],
    ['cactus-knight','ハリサボ', `
      <path class="coat" d="M37 63Q21 66 20 50L21 39Q25 31 31 40L34 53L44 51M85 63Q104 61 105 46Q105 35 114 38Q121 56 109 70L84 77"/>
      <path class="coat" d="M43 93Q38 74 41 48Q43 30 61 27Q83 27 87 48L88 92Z"/>
      <path class="mark" d="M62 28Q47 27 46 17Q55 10 61 19Q63 7 73 10Q79 18 69 27Z"/>
      <path class="ink" d="M51 60h3m20 0h3M62 69q4 4 8 0M51 78l-2 6m27-6l2 6m-13-7v12"/>
    `],
    ['root-stag','ネッコジカ', `
      <path class="ink" d="M42 51L33 35L17 29M33 35L31 16M35 41L45 24M75 48L86 32L104 27M86 32L94 13M83 37L73 21" style="stroke-width:4"/>
      <path class="mark" d="M17 29L9 19L23 21ZM33 18L25 6L37 9ZM99 27L114 17L109 30ZM92 17L96 5L105 10Z"/>
      <path class="shade" d="M43 73L32 91H52L61 82L69 94H91L78 73Z"/>
      <path class="coat" d="M35 53L22 44Q39 42 50 51L65 48Q83 40 96 43L84 56L77 75L60 84L45 72Z"/>
      <path class="ink" d="M44 59l6 2m22-2l-6 2m-10 11h7"/>
    `],
    ['spore-dancer','ホコリダケ', `
      <path class="shade" d="M50 55Q42 72 38 75L27 61L20 66Q25 87 42 84L38 97H56L63 84L73 97H90L80 81Q99 77 109 62L102 57L82 68L74 53Z"/>
      <path class="coat" d="M15 48Q23 20 55 15Q82 12 112 43L104 57Q68 67 24 60Z"/>
      <path class="mark" d="M29 45Q36 28 57 25Q71 32 55 40Z M77 30Q87 33 94 42L77 44Z"/>
      <path class="ink" d="M45 57h3m28-1h3M59 57q4 4 8 0"/>
      <circle class="mark" cx="21" cy="21" r="4"/><circle class="mark" cx="108" cy="20" r="4"/>
    `]
  ] },
  { category: '鉱物', species: [
    ['quartz-hermit','スイショウヤドリ', `
      <path class="ink" d="M46 75L26 81L18 91M61 76L49 94H39M83 75L102 83L111 92M73 77L80 94H91"/>
      <path class="shade" d="M41 48L33 25L48 18L64 46L64 19L79 8L91 25L88 49L103 33L116 39L109 63L87 75L52 73Z"/>
      <path class="coat" d="M31 72L38 56L64 46L88 53L102 69L94 86H43Z"/>
      <path class="mark" d="M38 56l26-10l24 7l-17 11l-28 1Z"/>
      <path class="ink" d="M47 74h3m16 0h3"/>
    `],
    ['basalt-ram','クロイワヒツジ', `
      <path class="shade" d="M34 75L29 93H48L54 77M77 74L80 93H97L99 72"/>
      <path class="coat" d="M22 53L43 38H86L106 52L109 71L90 82H45L24 73Z"/>
      <path class="mark" d="M70 44L88 25L108 28L118 43L110 62L94 66L85 56L93 48L101 51L105 43L99 36L86 42L79 54Z"/>
      <path class="shade" d="M14 51L30 43L53 52L54 72L39 83L20 73L9 66Z"/>
      <path class="ink" d="M24 56l7 2m7 13h5M56 51l5 8l-6 7"/>
    `],
    ['salt-pyramid','シオノカケラ', `
      <path class="coat" d="M13 81L59 15L112 76L67 96Z"/>
      <path class="shade" d="M59 15L112 76L67 96Z"/>
      <path class="mark" d="M28 74L59 27L63 83Z"/>
      <path class="ink" d="M39 66l6-5m6-7l5-5m-5 23l6-2"/>
      <path class="mark" d="M102 16l9 7l-9 8l-9-8ZM22 22l6 6l-6 6l-6-6Z"/>
    `],
    ['lodestone-orb','ジシャクマル', `
      <path class="shade" d="M32 39H13Q4 39 4 50V69Q4 81 16 81H32V68H18V52H32ZM96 39H115Q124 39 124 50V69Q124 81 112 81H96V68H110V52H96Z"/>
      <path class="mark" d="M4 58H18V69H4M124 58H110V69H124"/>
      <circle class="coat" cx="64" cy="58" r="35"/>
      <path class="shade" d="M30 56Q64 75 98 56L95 71Q64 85 33 71Z"/>
      <ellipse class="mark" cx="64" cy="60" rx="15" ry="10"/><circle class="eye" cx="64" cy="60" r="4"/>
      <path class="ink" d="M54 30l4-5m10 4l3-4"/>
    `],
    ['geode-golem','ガランドウイワ', `
      <path class="shade" d="M28 39L15 43L8 67L18 80L33 71L39 51M89 38L107 39L121 64L112 80L96 72L88 58M38 77L31 94L53 94L60 79M74 78L82 94H103L97 77"/>
      <path class="coat" d="M35 27L65 17L94 30L105 62L90 85H37L24 62Z"/>
      <path class="shade" d="M45 38L65 30L86 40L89 63L75 75L49 71L39 57Z"/>
      <path class="mark" d="M50 66L49 53L58 42L65 55L72 39L81 50L77 70Z"/>
      <path class="ink" d="M43 33h2m38 0h2"/>
    `]
  ] },
  { category: '道具', species: [
    ['kettle-walker','ヤカンプク', `
      <path class="ink" d="M85 43Q111 34 111 60Q108 73 91 70M51 85l-7 11m28-11l7 11" style="stroke-width:5"/>
      <path class="shade" d="M35 52L14 36L8 43Q16 70 36 72Z"/>
      <path class="coat" d="M34 45Q61 35 90 44L97 76Q92 89 62 89Q33 89 27 76Z"/>
      <path class="mark" d="M32 46L43 35H78L91 46Z"/>
      <circle class="shade" cx="61" cy="32" r="6"/>
      <path class="ink" d="M50 62h3m18 0h3M58 73q4 5 8 0"/>
      <path class="ink" d="M41 26q-8-8 2-13m34 10q8-8-2-13"/>
    `],
    ['umbrella-hopper','カサトビ', `
      <path class="shade" d="M61 57H70L70 81Q73 87 85 87L96 90Q83 100 61 94Q53 90 61 80Z"/>
      <path class="coat" d="M8 54Q22 26 61 24L64 14L69 24Q108 27 120 54Q108 46 94 60Q79 49 64 62Q48 49 33 60Q20 48 8 54Z"/>
      <path class="mark" d="M33 59Q41 32 61 24L65 61Q50 49 33 59Z M94 59Q88 36 69 25Q102 28 119 53Q106 47 94 59Z"/>
      <ellipse class="mark" cx="65" cy="69" rx="11" ry="8"/><circle class="eye" cx="65" cy="69" r="3"/>
      <path class="ink" d="M17 16l-5 9m101-9l-5 9"/>
    `],
    ['needle-compass','ミチシルベ', `
      <path class="shade" d="M53 24V11H75V24M86 82L109 92L101 96L80 89"/>
      <path class="coat" d="M37 22H91L108 50L103 75L85 92H42L22 74L20 49Z"/>
      <circle class="mark" cx="64" cy="56" r="27"/>
      <path class="shade" d="M48 73L59 45L80 36L71 66Z"/>
      <path class="eye" d="M59 45L80 36L71 66Z"/><circle class="eye" cx="64" cy="56" r="3"/>
      <path class="ink" d="M37 52h2m51 2h2m-28 22v2"/>
    `],
    ['ribbon-shears','ハサミリボン', `
      <path class="mark" d="M64 56L30 20L19 10L22 30L51 62M64 56L96 20L109 10L106 30L78 63"/>
      <path class="coat" fill-rule="evenodd" d="M66 48Q88 51 91 66Q111 53 120 67Q127 89 105 94Q91 97 79 82L66 69L52 82Q41 98 24 93Q8 88 10 72Q12 56 37 66Q42 52 66 48ZM28 71Q14 75 25 85Q35 91 44 78Q35 68 28 71ZM100 71Q91 69 87 78Q96 90 105 85Q115 78 100 71Z"/>
      <circle class="shade" cx="65" cy="59" r="7"/><circle class="eye" cx="65" cy="59" r="2"/>
      <path class="ink" d="M46 60h3m31 0h3"/>
    `],
    ['bell-tumbler','カネコロ', `
      <path class="ink" d="M50 29Q49 10 64 10Q78 10 77 29" style="stroke-width:5"/>
      <path class="coat" d="M22 67Q34 58 36 41Q39 25 64 25Q90 25 93 40Q95 57 108 68L112 78L96 85H34L16 78Z"/>
      <path class="mark" d="M17 76Q66 83 111 76L106 85Q63 95 21 85Z"/>
      <path class="shade" d="M57 86H73Q74 98 65 98Q55 98 57 86Z"/>
      <path class="ink" d="M47 51h5m25 0h5M58 64q6 5 12 0M19 44l-7-5m97 5l7-5"/>
    `]
  ] },
  { category: '精霊', species: [
    ['wisp-tail','ヒノオバケ', `
      <path class="coat" d="M16 76Q33 75 41 56Q36 35 57 26Q63 21 64 8Q85 11 80 33Q107 31 112 54Q116 83 88 90Q60 97 43 86Q24 91 16 76Z"/>
      <path class="mark" d="M32 79Q44 75 50 63Q63 83 80 78Q95 74 108 61Q109 79 89 88Q61 96 43 86Z"/>
      <path class="ink" d="M61 51h2m21 0h2m-13 9q3 5 6 0"/>
      <path class="mark" d="M20 46Q17 39 26 28Q33 38 29 43ZM107 24Q105 16 110 12Q119 23 111 28Z"/>
    `],
    ['rain-veil','シグレヒメ', `
      <path class="mark" d="M12 69Q31 64 37 49L47 65L36 85L25 91L24 78ZM116 69Q97 64 91 49L81 65L92 85L103 91L104 78Z"/>
      <path class="coat" d="M28 48Q45 42 45 29Q49 13 64 9Q79 13 83 29Q83 42 100 48L90 51Q93 65 86 78L75 73L64 88L53 73L42 78Q34 62 38 51Z"/>
      <path class="shade" d="M48 46Q50 34 64 32Q78 34 80 46L71 56H57Z"/>
      <path class="eye" d="M54 44h6m8 0h6"/>
      <path class="mark" d="M64 91l5 6l-5 5l-5-5Z"/>
    `],
    ['echo-mask','コダマメン', `
      <path class="shade" d="M28 67Q16 45 25 21Q38 28 45 43M83 43Q97 26 104 21Q113 46 100 67"/>
      <path class="coat" d="M31 36L49 25L64 28L79 25L97 36L102 60L88 79L64 94L40 79L26 60Z"/>
      <path class="mark" d="M30 56L57 46L50 62L37 66ZM98 56L71 46L78 62L91 66ZM64 61L76 74L64 84L52 74Z"/>
      <path class="ink" d="M41 57l8-3m38 3l-8-3m-19 20h8"/>
    `],
    ['moon-ribbon','ツキノオビ', `
      <path class="coat" d="M67 15Q31 13 20 44Q7 77 38 92Q68 106 91 80Q74 84 63 75Q48 65 50 48Q51 29 67 15Z"/>
      <path class="shade" d="M17 59Q39 82 62 82L92 80Q72 102 44 93Q21 86 17 59Z"/>
      <path class="mark" d="M81 48L89 20L98 40L118 49L97 57L87 74Z"/>
      <path class="ink" d="M33 52l5 3m-5 12l7 1"/>
      <circle class="mark" cx="105" cy="77" r="4"/>
    `],
    ['wind-knot','ムスビカゼ', `
      <path class="coat" d="M64 46Q29 9 12 36Q-1 59 23 70Q42 78 61 58Q89 89 109 73Q130 57 114 36Q98 18 64 46Z M48 47Q26 29 22 44Q19 58 33 56Q41 56 48 47Z M80 52Q101 68 107 56Q113 42 98 42Q88 43 80 52Z" fill-rule="evenodd"/>
      <path class="shade" d="M53 65L44 91L54 98L66 70L75 96L87 91L76 62Z"/>
      <circle class="mark" cx="65" cy="55" r="13"/>
      <path class="ink" d="M59 53h1m9 0h1m-8 7q3 3 6 0"/>
    `]
  ] },
  { category: 'ドラゴン族', species: [
    ['crater-wyrm','クレータードラ',`
      <path class="shade" d="M65 67Q87 68 111 48Q120 55 111 68L94 82L113 87Q113 94 94 93L65 88Z"/>
      <path class="mark" d="M60 49L77 16L84 37L104 26L94 53L75 70Z"/>
      <path class="coat" d="M61 52Q81 56 85 75L80 89H69L67 78L55 78L53 91H38L32 74Z"/>
      <path class="shade" d="M20 40L18 17L38 31L52 13L56 38Z"/>
      <path class="coat" d="M15 43Q27 29 50 32L65 46L54 68L24 69L11 61Z"/>
      <path class="mark" d="M11 60L51 57L54 66L25 72Z"/><path class="ink" d="M24 49h2m19-3l6 3"/>
    `],
    ['river-serpent','ウズナガ',`
      <path class="coat" d="M21 61Q4 86 38 93Q75 101 99 79Q117 58 96 52Q81 49 68 68Q56 85 40 81Q32 79 40 69Z"/>
      <path class="shade" d="M41 85Q61 86 79 65Q91 54 102 61Q82 66 81 77Q67 95 40 91Z"/>
      <path class="mark" d="M100 57Q111 42 126 49L119 59L124 70Q110 70 100 57Z"/>
      <path class="mark" d="M23 43L11 19L33 34L44 12L49 38Z"/>
      <path class="coat" d="M13 45L29 34L49 37L61 50L52 65L30 71L12 63Z"/>
      <path class="ink" d="M24 47l4 1m15-2l5 3M15 59q12 5 27 0"/>
    `],
    ['sail-drake','ホバネドラ',`
      <path class="mark" d="M62 57Q38 16 5 19Q13 34 9 50Q33 42 44 64L62 75ZM62 57Q83 16 122 12Q120 29 126 41Q101 39 85 61L64 75Z"/>
      <path class="shade" d="M49 65L36 83L22 88L31 96L66 88Q85 81 77 66Z"/>
      <path class="coat" d="M54 49L59 27L67 39L77 28L78 45L94 53L83 67L69 69L63 85L48 78Z"/>
      <path class="ink" d="M68 46l5 3m5 5l7 1M18 26l30 30m62-36L82 52"/>
    `],
    ['crown-dragon','カンムリリュウ',`
      <path class="shade" d="M40 71L22 87H43L57 75M83 71L105 88H84L72 77"/>
      <path class="coat" d="M45 43Q33 63 40 81L53 94H74L90 77Q94 55 81 43Z"/>
      <path class="mark" d="M50 71L61 59L78 65L79 83L65 92L50 85Z"/>
      <path class="mark" d="M29 49L22 22L39 30L47 10L59 25L73 8L82 28L103 16L97 48Z"/>
      <path class="coat" d="M29 40L51 31L81 30L99 43L99 59L78 72L48 67L26 55Z"/>
      <path class="ink" d="M37 47h5m41-2h5M55 57l9 6l10-7"/>
    `],
    ['coil-dragon','マキトグロ',`
      <path class="coat" d="M100 37Q130 61 109 81Q92 102 55 94Q21 90 27 74Q35 56 60 61Q78 68 67 83L51 80Q57 72 46 74Q42 79 57 83Q101 87 100 67Q98 57 87 55Z"/>
      <path class="mark" d="M81 22L92 9L109 26L121 23L116 43L98 51Z"/>
      <path class="coat" d="M100 33Q95 16 78 15L60 24L42 24L44 48L62 57L83 56L101 49Z"/>
      <path class="mark" d="M43 42L64 39L80 44L87 52L64 58L45 50Z"/>
      <path class="ink" d="M65 31l8 3M49 34h3m37 35l9 4m-18 9l3 10"/>
    `]
  ] },
  { category: 'ゾンビ族', species: [
    ['grave-hand','ハカツカミ',`
      <path class="shade" d="M13 89L29 76L49 80L61 67L82 68L98 75L118 89L109 96H22Z"/>
      <path class="coat" d="M42 82L39 62L25 48Q22 38 30 36Q35 35 43 45L44 18Q47 9 54 13L59 41L66 18Q75 12 78 21L75 49L87 35Q96 32 98 41L87 65L78 71L81 87Z"/>
      <path class="mark" d="M43 64L82 56L84 63L47 75Z"/>
      <path class="ink" d="M54 52h2m16-3h2M59 79l4 4l5-7"/>
    `],
    ['bandage-walker','マキマミー',`
      <path class="shade" d="M41 64L23 71L15 62L25 52L44 50M87 63L107 53L116 62L104 74L86 77M43 78L38 94H54L61 83M75 80L82 94H99L87 77"/>
      <path class="coat" d="M37 48Q36 29 46 19Q64 8 81 14Q96 25 91 47L96 72L84 86L53 87L33 75Z"/>
      <path class="shade" d="M36 38L91 26L93 47L39 57Z"/>
      <path class="mark" d="M37 56L90 45L93 54L40 67ZM37 68L94 57L96 67L43 80ZM36 31L84 18L90 25L37 40Z"/>
      <path class="eye" d="M50 43h4m22-5h4"/>
    `],
    ['bone-hound','ホネヌスミ',`
      <path class="ink" style="stroke-width:5" d="M41 61L71 65L105 59L117 45M54 72L45 93H34M82 70L89 91H102"/>
      <path class="mark" d="M49 57L69 50L100 52L110 67L95 76L72 74L53 66ZM64 57l3 12m12-14l1 15m12-14l-1 13"/>
      <path class="coat" d="M39 38L37 20L49 26L56 42L55 60L39 72L18 71L10 64L14 55L25 52L28 40Z"/>
      <path class="shade" d="M31 55Q32 47 40 48Q47 49 45 56L37 61Z"/><path class="ink" d="M17 65h12m-8 0v5"/>
    `],
    ['patchwork-head','ツギハギラ',`
      <path class="shade" d="M29 45L9 52L12 62L29 64M99 47L119 53L118 65L98 67M38 78L27 94H50L59 83M75 80L81 94H105L94 78"/>
      <path class="coat" d="M26 33L38 16L72 12L94 24L104 48L101 76L83 90L48 88L28 72Z"/>
      <path class="mark" d="M28 34L38 16L63 13L56 37L38 45Z"/>
      <ellipse class="mark" cx="79" cy="46" rx="9" ry="11"/>
      <path class="ink" d="M43 50l5 5m-4 1l5-7m30-5h2M48 71l33-3M58 67v8m13-9v7M57 23l8 2m-11 7l7 3"/>
    `],
    ['grave-bloom','ハカバネ',`
      <path class="shade" d="M28 90Q15 75 35 75Q42 56 59 68Q77 52 87 72Q111 68 112 91Z"/>
      <path class="mark" d="M62 38Q32 37 29 18Q50 12 60 25Q66 5 91 10Q92 27 72 37Z"/>
      <path class="coat" d="M41 29L77 28L93 45L90 77L79 88L47 88L35 74L34 46Z"/>
      <path class="shade" d="M49 45Q58 42 60 51Q56 60 46 57Q41 50 49 45ZM71 48Q82 41 86 52Q84 61 73 59Z"/>
      <path class="mark" d="M55 70h26v12H55Z"/><path class="ink" d="M64 70v10m9-10v10M60 61l3 3l3-3"/>
    `]
  ] },
  { category: '魚族', species: [
    ['sawfin-shark','ノコバザメ', `
      <path class="shade" d="M84 48L116 26L108 51L122 77L85 66Z"/>
      <path class="mark" d="M43 43L65 17L72 45Z"/>
      <path class="coat" d="M12 54L34 40Q60 29 87 45L104 57L90 70Q54 87 26 71L7 68L12 62L5 59Z"/>
      <path class="mark" d="M11 60L42 64Q65 68 93 62L91 69Q54 87 26 71L7 68L12 62Z"/>
      <path class="shade" d="M56 63L77 67L64 86L51 82Z"/>
      <path class="ink" d="M27 51l7-2m10 0l-2 8m7-7l-2 8M16 65l5 2l5-2l5 3"/>
    `],
    ['pin-puffer','ハリマルフグ', `
      <path class="shade" d="M90 47L117 36L112 51L122 65L92 69Z"/>
      <path class="coat" d="M27 45L21 29L37 34L43 15L54 27L68 12L74 30L93 22L91 41L107 45L97 56L109 72L91 77L88 94L71 84L57 99L49 84L31 91L33 77L16 73L24 61L12 50Z"/>
      <path class="mark" d="M27 64Q57 43 97 63Q94 80 67 84Q38 85 27 64Z"/>
      <path class="ink" d="M37 45h4m27 0h4M42 71l3 4m34-7l-3 4"/>
      <ellipse class="shade" cx="52" cy="58" rx="8" ry="5"/>
    `],
    ['beacon-angler','チョウチンボウ', `
      <path class="ink" d="M59 42Q51 13 30 16Q17 17 16 29" style="stroke-width:4"/>
      <circle class="mark" cx="16" cy="33" r="7"/><circle class="eye" cx="14" cy="31" r="2"/>
      <path class="mark" d="M92 56L116 45L113 58L120 73L90 72Z"/>
      <path class="coat" d="M16 68Q18 42 43 37Q68 30 94 47Q109 61 92 78Q70 93 33 88L13 80Z"/>
      <path class="shade" d="M15 65L46 59L60 70Q48 87 28 83L14 79Z"/>
      <path class="eye" d="M22 66l5 7l5-9l6 7l6-8"/>
      <circle class="mark" cx="38" cy="51" r="5"/><circle class="ink" cx="37" cy="51" r="1"/>
      <path class="mark" d="M72 61Q91 63 91 76Q78 74 72 61Z"/>
    `],
    ['kite-ray','ヒラトビエイ', `
      <path class="shade" d="M61 70Q73 77 88 83Q100 86 110 79Q111 92 88 94L60 86Z"/>
      <path class="coat" d="M8 45Q36 49 51 29L64 20L78 30Q95 47 120 43L108 70L86 71L64 87L42 72L21 71Z"/>
      <path class="mark" d="M12 49Q31 56 51 43L46 63L26 68ZM116 48Q97 54 78 43L83 63L103 68Z"/>
      <path class="shade" d="M64 29L72 42L64 52L56 42Z"/>
      <path class="ink" d="M49 52h4m23 0h4M57 64q7 5 14 0"/>
    `],
    ['brocade-carp','ニシキナガレ', `
      <path class="mark" d="M71 76Q91 72 106 42Q118 49 108 66L121 70Q105 90 76 93Z"/>
      <path class="shade" d="M58 37Q72 35 89 46L95 57L82 66Z"/>
      <path class="coat" d="M25 30Q43 23 61 34Q78 44 75 61Q68 78 82 76L91 83Q78 99 57 91Q40 87 41 68Q43 56 30 59Q18 58 13 46Z"/>
      <path class="mark" d="M24 33Q44 25 53 34L55 42L44 49L38 42L24 45ZM50 57Q61 53 75 58L70 71L59 75L53 69Z"/>
      <path class="ink" d="M25 47h3M14 49q-7 1-8 6m11 0q-4 3-3 8"/>
    `]
  ] },
  { category: '鳥族', species: [
    ['sickle-falcon','カマバネ', `
      <path class="coat" d="M60 65Q22 64 7 34Q39 45 56 44Q34 33 26 14Q56 37 67 47Q85 31 120 26Q114 48 91 59L74 66Z"/>
      <path class="mark" d="M16 42Q43 49 63 45L62 56Q39 60 16 42ZM75 54Q96 35 113 33Q106 46 87 55Z"/>
      <path class="shade" d="M55 65L41 91L62 84L75 94L76 68Z"/>
      <path class="coat" d="M58 51Q75 36 91 47L107 54L97 64L85 65Q80 82 67 83L52 73Z"/>
      <path class="mark" d="M96 52L107 54L104 66L97 62Z"/>
      <path class="ink" d="M83 53l6 1"/>
    `],
    ['hush-owl','シジマフクロウ', `
      <path class="shade" d="M26 58Q14 73 22 90L37 84M96 58Q111 72 103 90L89 86M43 86L37 97H55L60 89M72 88L76 97H93L87 86"/>
      <path class="coat" d="M26 41L22 19L43 34Q64 23 83 34L103 18L101 44Q111 70 90 89Q64 102 35 88Q17 71 26 41Z"/>
      <path class="mark" d="M33 45Q48 35 64 48Q81 34 96 46Q105 67 84 73Q71 77 64 66Q54 78 38 71Q25 64 33 45Z"/>
      <circle class="shade" cx="47" cy="56" r="10"/><circle class="shade" cx="81" cy="56" r="10"/>
      <circle class="eye" cx="50" cy="52" r="2.5"/><circle class="eye" cx="84" cy="52" r="2.5"/>
      <path class="mark" d="M59 66L69 65L65 75Z"/><path class="ink" d="M47 83l4 3m13-4l4 3m12-5l4 3"/>
    `],
    ['spear-heron','ヤリクチサギ', `
      <path class="ink" d="M63 75L55 87L60 97H46M78 75L82 87L73 97H88" style="stroke-width:3.5"/>
      <path class="coat" d="M24 58Q34 63 59 58Q74 54 58 42Q43 33 51 20Q61 10 78 19L87 32L76 39Q64 33 67 39Q100 56 91 71Q85 81 63 79L36 74Z"/>
      <path class="mark" d="M75 27L122 37L79 39Z"/>
      <path class="shade" d="M37 66Q62 55 86 62Q74 77 55 74Z"/>
      <path class="ink" d="M65 26h3M18 87h16m58 0h17m-97 7h13"/>
    `],
    ['trail-rhea','ドタバシリ', `
      <path class="ink" d="M57 74L51 84L36 92H22m55-19l12 12l16 9h12" style="stroke-width:5"/>
      <path class="mark" d="M25 59L8 42L39 45L21 32L58 45Z"/>
      <path class="coat" d="M22 61Q42 39 70 47Q78 50 82 40L82 29Q86 16 103 23Q113 30 112 40L99 48L96 62Q89 84 63 84Q35 85 22 61Z"/>
      <path class="mark" d="M86 26L81 11L91 17L95 5L103 20M109 32L123 38L113 43L103 39Z"/>
      <path class="shade" d="M35 60Q47 50 65 56L69 65L53 75Z"/>
      <path class="ink" d="M99 32h2"/>
    `],
    ['sled-penguin','ヒレペン', `
      <path class="shade" d="M49 72L38 91L58 96L70 84M79 72L84 94H100L94 81"/>
      <path class="coat" d="M32 52Q33 26 47 17Q64 6 84 18Q99 29 96 52Q92 58 100 68L114 79L108 86L88 81L75 90Q48 96 30 77L16 83L14 74Z"/>
      <path class="mark" d="M46 44Q49 34 61 41Q72 31 83 45L82 54Q96 72 76 86Q52 91 39 75Q35 62 46 52Z"/>
      <path class="mark" d="M57 50L74 48L67 59Z"/>
      <path class="ink" d="M50 46h2m25-2h2M8 93h21m77 0h14"/>
    `]
  ] },
  { category: '幽霊族', species: [
    ['sheetspecter','シーツノッポ', `
      <path class="coat" d="M21 86Q38 63 38 39Q39 18 64 9Q89 16 91 40Q96 67 110 83L95 94L81 83L68 98L55 86L42 95L29 84Z"/>
      <path class="shade" d="M31 80Q43 65 45 49Q47 67 56 83L42 95L29 84Z M70 89Q81 67 83 53Q90 74 96 87L95 94L81 83L68 98Z"/>
      <path class="mark" d="M31 63Q15 61 10 47Q25 51 36 49M94 51Q109 51 119 42Q116 60 101 65"/>
      <ellipse class="shade" cx="55" cy="44" rx="5" ry="9"/><ellipse class="shade" cx="73" cy="43" rx="5" ry="9"/>
      <path class="ink" d="M60 62q5-4 10 0"/>
    `],
    ['mirror-phantom','カガミウツロ', `
      <path class="mark" d="M60 13L69 5L77 13L88 11L91 23L106 27L105 43L116 56L106 68L105 85L89 85L82 99L67 94L53 100L44 88L26 86L26 72L14 61L23 47L21 33L36 28L41 16Z"/>
      <path class="shade" d="M63 19Q96 20 100 53Q104 85 72 91Q38 94 31 64Q25 36 52 24Z"/>
      <path class="coat" d="M46 72Q50 60 49 50Q49 35 65 32Q81 32 85 50Q88 65 77 70L82 75L73 82L65 74L56 83Z"/>
      <path class="eye" d="M57 52h4m12 0h4"/>
      <path class="ink" d="M29 14l-5 13M17 23l17-5m79 62l10 9"/>
    `],
    ['shadow-step','カゲヌケ', `
      <path class="shade" d="M9 83Q46 71 47 62Q33 49 44 39Q54 28 57 20L72 26Q81 12 91 10L94 29Q112 34 111 49Q111 68 91 73Q94 83 117 87L105 96L74 91L58 98L24 95Z"/>
      <path class="coat" d="M22 85Q55 78 65 61Q58 52 61 43Q67 32 82 34Q101 34 103 48Q104 59 87 64L78 84L59 92Z"/>
      <path class="eye" d="M70 46l5 3m16-3l-5 3"/>
      <path class="ink" d="M9 64l12-6m-5 12l14-5M91 95h18"/>
    `],
    ['ink-apparition','シミワラシ', `
      <path class="coat" d="M19 72L32 62L22 49L38 44L33 30L49 33L48 17L62 28L75 16L79 32L94 26L91 41L111 45L100 55L114 64L98 73L104 92L87 90L76 101L64 90L49 101L44 87L28 94L31 80Z"/>
      <path class="mark" d="M33 64Q40 48 61 45Q87 41 99 64Q89 70 83 79L77 92L66 86L58 92L52 82Q38 77 33 64Z"/>
      <path class="ink" d="M46 59h8m27 0h8M55 72l7 5l5-5l6 5l6-4"/>
      <circle class="shade" cx="18" cy="31" r="5"/><circle class="mark" cx="110" cy="24" r="4"/><circle class="shade" cx="114" cy="90" r="4"/>
    `],
    ['keyhole-haunt','カギアナゴースト', `
      <path class="shade" d="M21 83V49Q19 16 51 8Q76 2 97 21Q107 34 106 54V84L94 96L69 92L51 100L37 91Z"/>
      <path class="coat" d="M30 76V48Q29 22 54 16Q77 11 93 29Q98 37 98 49V78L85 89L69 85L50 93Z"/>
      <path class="mark" d="M43 47Q43 26 63 26Q83 26 84 45Q84 56 74 60L82 77H46L54 60Q43 56 43 47Z"/>
      <path class="ink" d="M53 45l4-3m13 0l4 3M59 60h10"/>
      <path class="mark" d="M100 60L112 54L120 64L113 71L119 80L108 83L103 74Z"/>
    `]
  ] }
];

const monsterSpecies = monsterGroups.flatMap(({category,species}) =>
  species.map(([id,name,art]) => ({id,name,category,art}))
);

// Check newer groups first so other JANs retain their previous species.
const speciesReleases = [
  ['bird-ghost-species-v1:',45,55],
  ['fish-species-v1:',40,45],
  ['expanded-species-v1:',30,40]
];
function speciesFor(monster) {
  for (const [seed,start,end] of speciesReleases) {
    const roll = mulberry32(hashSeed(seed + monster.jan));
    const count = end - start;
    if (roll() < count / end) return monsterSpecies[start + Math.floor(roll() * count)];
  }
  return monsterSpecies[hashSeed('species-v1:' + monster.jan) % 30];
}

// Keep palette order stable so an existing JAN keeps its color and epithet.
const attributePalettes = {
  火: [
    ['緋色','緋炎',8,78,55], ['橙','焔橙',28,90,57],
    ['黄金','金火',47,87,57], ['紅紫','紅蓮',339,72,51]
  ],
  水: [
    ['青','蒼波',219,76,52], ['水色','澄波',203,77,72],
    ['シアン','碧潮',182,82,53], ['藍','深潮',238,53,47]
  ],
  草: [
    ['若草色','若芽',86,61,63], ['緑','翠葉',139,52,49],
    ['オリーブ','木陰',66,45,47], ['苔色','苔衣',105,35,42]
  ],
  光: [
    ['金色','金閃',46,90,62], ['真珠色','白耀',45,45,88],
    ['淡桃色','暁光',348,73,77], ['淡紫色','紫光',265,67,78]
  ],
  闇: [
    ['紫紺','紫影',275,55,41], ['黒灰色','黒霧',225,13,34],
    ['深い赤紫','宵紅',317,53,42], ['濃い青緑','幽翠',171,50,37]
  ]
};
function paletteFor(monster) {
  const palettes = attributePalettes[monster.type];
  const roll = mulberry32(hashSeed('palette-v2:' + monster.jan));
  const index = Math.floor(roll() * palettes.length);
  const [label, epithet, hue, saturation, lightness] = palettes[index];
  return {label, epithet, hue, saturation, lightness};
}
function monsterArt(monster) {
  const {id,art} = speciesFor(monster);
  const {hue,saturation,lightness} = paletteFor(monster);
  const accent = (hue + 35) % 360;
  const rank = ['normal','rare','super','ultra','legend'].indexOf(monster.rarity);
  return `<svg viewBox="0 0 128 110" class="monster-art" data-species="${id}" aria-hidden="true"
    style="--coat:hsl(${hue}, ${saturation}%, ${lightness}%);--shade:hsl(${hue}, ${saturation}%, ${lightness - 15}%);--mark:hsl(${accent}, ${saturation}%, ${Math.min(lightness + 20, 95)}%)">
    <ellipse cx="64" cy="99" rx="43" ry="5" fill="#273554" opacity=".14"/>
    <g stroke="#29334c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${art}</g>
    <g fill="#ffe8a2" stroke="#9a641e" stroke-width="1.2" stroke-linejoin="round">
      ${rank >= 1 ? '<path d="m113 7 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>' : ''}
      ${rank >= 2 ? '<path d="m14 8 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>' : ''}
      ${rank >= 3 ? '<path d="m119 86 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z"/>' : ''}
      ${rank === 4 ? '<ellipse cx="64" cy="6" rx="16" ry="4" fill="none" stroke="#c4862b" stroke-width="2.5"/>' : ''}
    </g>
  </svg>`;
}
