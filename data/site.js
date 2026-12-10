/* Site content — edited by the admin panel (/admin/). Plain JSON after the '=' sign. */
window.SITE_DATA = {
  "profile": {
    "name": "Jordin Johns",
    "shortName": "JJ",
    "role": "3D Game Artist & Designer",
    "headline": "I build game worlds.",
    "tagline": "Assets, environments and visual experiences crafted for interactive worlds.",
    "location": "Kerala, India",
    "availability": "Available for opportunities",
    "heroImage": "assets/images/character-anime.webp",
    "heroCaption": "Character study — personal work",
    "aboutTitle": "Art meets interaction.",
    "about": "I'm a game artist creating immersive visual experiences through 3D assets, environments and game-ready design. I'm completing a BA in Interactive Game Art Design & Development at Jain Deemed-to-be University, Kochi, moving between the artistic and technical sides of production.\n\nMy work spans stylized props, vehicle modelling, digital sculpting, modular environments, character illustration and gameplay-focused UI.",
    "email": "jordin.jain@gmail.com",
    "resume": "",
    "socials": [
      { "label": "LinkedIn", "url": "https://www.linkedin.com/in/jordin-johns2005" }
    ]
  },
  "stats": [
    { "value": "auto", "label": "Projects showcased" },
    { "value": "3D+2D", "label": "Art & design disciplines" },
    { "value": "2027", "label": "Expected graduation" },
    { "value": "∞", "label": "Ideas to build" }
  ],
  "skills": [
    { "title": "3D Modelling", "text": "Hard-surface, low-poly and stylized assets built clean and game-ready." },
    { "title": "Environment Art", "text": "Modular kits, composition and lighting that tell a story." },
    { "title": "Texturing & Materials", "text": "Hand-painted and PBR surfaces that read well in-engine." },
    { "title": "Game UI / Visual Design", "text": "HUDs and interfaces that feel native to the world." },
    { "title": "Game Design & Blueprints", "text": "Prototyping mechanics and level logic in Unreal Engine." }
  ],
  "tools": ["Blender", "Maya", "Unreal Engine 5", "Unity", "Substance Painter", "ZBrush", "Photoshop", "Marmoset Toolbag"],
  "education": [
    { "period": "2023 — 2027", "title": "BA — Interactive Game Art Design & Development", "place": "Jain Deemed-to-be University · Kochi" }
  ],
  "experience": [
    { "period": "Apr 2026", "title": "2D Artist", "place": "DynamicNXT", "text": "Contributed 2D game assets, illustrations and UI / visual assets for Project DN, a mobile game production." }
  ],
  "categories": [
    { "id": "environments", "label": "Environments" },
    { "id": "props", "label": "3D Props" },
    { "id": "vehicles", "label": "Vehicles" },
    { "id": "characters", "label": "Character Art" },
    { "id": "game-design", "label": "Game Design" },
    { "id": "ui", "label": "UI / UX" }
  ],
  "projects": [
    {
      "id": "church",
      "title": "Modular Church Environment",
      "category": "environments",
      "type": "3D Environment Art",
      "year": "",
      "featured": true,
      "tools": ["Blender", "Modular Modelling", "Environment Art"],
      "summary": "Architectural environment built from reusable modular assets.",
      "intro": "A church environment assembled from reusable architectural modules, built in Blender as a personal environment-art portfolio project.",
      "description": "This project explores modular environment production. Reusable architectural pieces — wall sections, pillars, doors, windows and roof components — were modelled and assembled into a complete church scene.\n\nA modular breakdown is shown alongside the final environment.",
      "cover": "assets/images/church-final.webp",
      "gallery": [
        { "src": "assets/images/church-final.webp", "caption": "Final church environment" },
        { "src": "assets/images/church-modules-01.webp", "caption": "Modular architectural pieces" },
        { "src": "assets/images/church-modules-02.webp", "caption": "Modular asset breakdown" }
      ],
      "links": []
    },
    {
      "id": "bmw",
      "title": "BMW 5 Series G60",
      "category": "vehicles",
      "type": "3D Vehicle Art",
      "year": "",
      "featured": true,
      "tools": ["Blender", "Hard-Surface Modelling", "Vehicle Art"],
      "summary": "Hard-surface vehicle modelling study.",
      "intro": "A 3D model of the BMW 5 Series G60 made in Blender, focusing on vehicle form and hard-surface modelling.",
      "description": "A personal modelling project studying automotive proportions and the major forms of the car. The images show the model viewport and modelling views.\n\nA final material and lighting presentation may be added later.",
      "cover": "assets/images/bmw-clay.webp",
      "gallery": [
        { "src": "assets/images/bmw-clay.webp", "caption": "BMW G60 model viewport" },
        { "src": "assets/images/bmw-wireframe.webp", "caption": "Selected mesh and modelling view" }
      ],
      "links": []
    },
    {
      "id": "impale",
      "title": "IMPALE",
      "category": "game-design",
      "type": "Game Development / Level Design",
      "year": "",
      "featured": true,
      "tools": ["Unreal Engine 5.6", "Blueprints", "Level Design"],
      "summary": "A platform obstacle prototype with falling nails and destructible floors.",
      "intro": "A platform obstacle prototype in Unreal Engine 5.6, with floating stone platforms, falling nails and destructible floor sections.",
      "description": "A gameplay prototype about navigating a dangerous platform environment. I built the layout and implemented the nail-spawning and floor-destruction logic with Blueprints.\n\nNails spawn around the player and destroy floor platforms on collision, creating a constantly changing traversal challenge.",
      "cover": "assets/images/impale-02.webp",
      "gallery": [
        { "src": "assets/images/impale-01.webp", "caption": "Floating platform environment" },
        { "src": "assets/images/impale-02.webp", "caption": "Low-angle gameplay environment" },
        { "src": "assets/images/impale-03.webp", "caption": "Level composition and obstacle layout" }
      ],
      "links": []
    },
    {
      "id": "drumstrike",
      "title": "DrumStrike",
      "category": "game-design",
      "type": "VR Game Design / Development",
      "year": "2026",
      "role": "Team project",
      "featured": true,
      "tools": [
        "Unreal Engine 5.6",
        "Blueprints",
        "VR"
      ],
      "summary": "A VR rhythm game where you defeat a giant oni by playing taiko drums in time.",
      "intro": "A VR rhythm game with one big boss fight. Your controllers become drumsticks, and five taiko drums are the only weapon against a giant oni.",
      "description": "Glowing notes fly towards five taiko drums on a 100 BPM beat, and each one has to be struck as it lands. Perfect and good hits damage the oni and build a combo, while the oni strikes back every 8 seconds. Players have to keep the rhythm going for about 110 hits to win.\n\nThere are no buttons to learn. Players swing the controllers like real drumsticks, and even the menu is played on the drums. Freestyle mode removes the boss so players can record their own beat, loop it and play along.\n\nThe fight takes place on a stone arena above a red sea, framed by a torii gate. The scene is red and black, while the drums, sticks and notes stay pale and bright so the things players need to hit stand out.",
      "videos": [
        {
          "title": "Trailer",
          "caption": "The DrumStrike trailer. Contains flashing lights.",
          "src": "assets/video/drumstrike-trailer.mp4",
          "poster": "assets/images/drumstrike/key-art.jpg"
        },
        {
          "title": "Boss fight",
          "caption": "A full fight against the oni, from the menu to victory.",
          "src": "assets/video/drumstrike-boss-fight.mp4",
          "poster": "assets/images/drumstrike/poster-boss-fight.jpg"
        },
        {
          "title": "Freestyle and menu",
          "caption": "Recording a beat in Freestyle, and the drum menu.",
          "src": "assets/video/drumstrike-freestyle.mp4",
          "poster": "assets/images/drumstrike/poster-freestyle.jpg"
        }
      ],
      "journey": [
        {
          "title": "The objective",
          "text": "The brief was an AR or VR game with at least 10 minutes of gameplay, where the player moves around, interacts with objects and does something unique.",
          "outcome": "",
          "image": "assets/images/drumstrike/notes-objective.jpg"
        },
        {
          "title": "Eight ideas on paper",
          "text": "Paintball with glowing paint, an enemy you can only see through a prism, a pirate steering past obstacles, and a horror game where you guide someone else through a bodycam. The closest to the final game was Hyper Jam, where blocks fly at the player while music plays. A church project got as far as a modelled building in Unreal.",
          "outcome": "Not built",
          "image": "assets/images/drumstrike/notes-hyper-jam.jpg"
        },
        {
          "title": "Taiko Boss",
          "text": "The final idea was the simplest to explain: face a giant boss and play drums in rhythm to damage it. We built it one piece at a time, from drumsticks that only respond to a real swing to notes, timing, health, the menu and music. The first playable version had the full fight, with a dark sphere floating over the sea as the boss.",
          "outcome": "First playable version",
          "image": "assets/images/drumstrike/first-playable.jpg"
        },
        {
          "title": "Bringing in the oni",
          "text": "The sphere became the oni, with its own idle movement, breathing and a roar when it attacks.",
          "outcome": "",
          "image": "assets/images/drumstrike/oni-first.jpg"
        },
        {
          "title": "Balancing the fight",
          "text": "At first 15 hits were enough to win, so a fight could end within seconds. The final oni takes 110 hits and strikes back every 8 seconds, so players have to hold the rhythm. Simple placeholder shapes made way for a stylised gate, lanterns and a harbour, and Freestyle mode was added.",
          "outcome": "Final version",
          "image": "assets/images/drumstrike/final-fight.jpg"
        }
      ],
      "documents": [
        {
          "title": "From first idea to final game",
          "caption": "The full development document, with all nine notebook ideas, the first and final versions, scoring and visual design.",
          "file": "assets/files/drumstrike-development.pdf",
          "pages": [
            {
              "src": "assets/images/drumstrike/page-1.jpg",
              "caption": "Overview and objective"
            },
            {
              "src": "assets/images/drumstrike/page-2.jpg",
              "caption": "The first notebook page"
            },
            {
              "src": "assets/images/drumstrike/page-3.jpg",
              "caption": "Paintball, extraction shooter and prism"
            },
            {
              "src": "assets/images/drumstrike/page-4.jpg",
              "caption": "Hyper Jam"
            },
            {
              "src": "assets/images/drumstrike/page-5.jpg",
              "caption": "Follow the Voice and Parish Clerk"
            },
            {
              "src": "assets/images/drumstrike/page-6.jpg",
              "caption": "Horror Bodycam"
            },
            {
              "src": "assets/images/drumstrike/page-7.jpg",
              "caption": "Captain of the Sea and the final idea"
            },
            {
              "src": "assets/images/drumstrike/page-8.jpg",
              "caption": "Against the objective"
            },
            {
              "src": "assets/images/drumstrike/page-9.jpg",
              "caption": "From first build to final version"
            },
            {
              "src": "assets/images/drumstrike/page-10.jpg",
              "caption": "First and final versions compared"
            },
            {
              "src": "assets/images/drumstrike/page-11.jpg",
              "caption": "The final game"
            },
            {
              "src": "assets/images/drumstrike/page-12.jpg",
              "caption": "Scoring and Freestyle"
            },
            {
              "src": "assets/images/drumstrike/page-13.jpg",
              "caption": "Controls and screen"
            },
            {
              "src": "assets/images/drumstrike/page-14.jpg",
              "caption": "Visual design and details"
            }
          ]
        }
      ],
      "cover": "assets/images/drumstrike/key-art.jpg",
      "gallery": [
        {
          "src": "assets/images/drumstrike/final-fight.jpg",
          "caption": "Five hits in a row, with the next note on its way"
        },
        {
          "src": "assets/images/drumstrike/oni-hit.jpg",
          "caption": "The oni flashes when a hit lands"
        },
        {
          "src": "assets/images/drumstrike/menu.jpg",
          "caption": "The menu, where every option is a drum"
        },
        {
          "src": "assets/images/drumstrike/freestyle.jpg",
          "caption": "Recording a beat in Freestyle"
        }
      ],
      "links": []
    },
    {
      "id": "zepto-clash",
      "title": "Zepto Clash",
      "category": "game-design",
      "type": "Mobile Game Design / Development",
      "year": "2026",
      "role": "Game design & development",
      "featured": false,
      "tools": [
        "Unity 6",
        "C#",
        "Game Design"
      ],
      "summary": "What if Zepto made a game for Christmas? A 30-second mobile arcade game about racing presents to the right chimney.",
      "intro": "What if Zepto made a game for Christmas? Zepto Clash is a third-year concept project: a quick festive minigame imagined for the delivery app.",
      "description": "You have 30 seconds and a cannon full of presents. Slide under a lit house, tap to fire straight up the chimney, then race to the next one, because each house goes dark for a moment after a delivery. Hits in a row build a streak worth up to five times the points.\n\nExpress orders ring a house in gold and pay triple points and extra time if you get there quickly. Burglars pop up in front of the houses, and any present that hits one costs 200 points and your streak.\n\nIt is a 2D landscape game for mobile, built in Unity 6. Movement sits under the left thumb and shooting under the right. The purple night sky sets the mood, while the red, green and gold controls stand out against it.\n\nThis is a student concept and is not affiliated with Zepto.",
      "journey": [
        {
          "title": "The brief",
          "text": "It began on one notebook page: the app is Zepto, the holiday is Christmas, and the goal is a minigame to mark the occasion. I listed what Christmas means: bringing joy, the birth of Jesus and the significance of the star.",
          "outcome": "",
          "image": "assets/images/zepto-clash/notes-brief.jpg"
        },
        {
          "title": "Idea 1: Follow the Star",
          "text": "The player follows the star along a path and has to reach the end with enough coins. I sketched two versions of the screen, then dropped the idea because the risk and the reward didn't match.",
          "outcome": "Cancelled",
          "image": "assets/images/zepto-clash/notes-follow-the-star.jpg"
        },
        {
          "title": "Idea 2: Create the Crib",
          "text": "Players collect a crib, a tree and decorations, arrange them on a tiled floor and earn discount coupons. The reward suited a shopping app, but how players would collect the items was never solved.",
          "outcome": "Not taken further",
          "image": "assets/images/zepto-clash/notes-crib-room.jpg"
        },
        {
          "title": "One quick action",
          "text": "The next concept kept the brief and replaced the journey and the decorating with a single action: shooting presents. In the first build, players dragged a crosshair to aim in any direction. The countdown put a cost on every shot and each hit paid out at once.",
          "outcome": "First playable version",
          "image": "assets/images/zepto-clash/game-start.jpg"
        },
        {
          "title": "Adding the polish",
          "text": "With the game working, the next pass was about feel: falling snow, glowing lights, trails behind the presents, and confetti and floating points on a hit. Before is on the left, after is on the right.",
          "outcome": "Effects pass",
          "image": "assets/images/zepto-clash/polish-before-after.jpg"
        },
        {
          "title": "A reason to move",
          "text": "The first build had one big weakness: players could hit every house from a single spot. So I took aiming away. The cannon now shoots only straight up and houses go dark after a delivery, which makes movement the heart of the game. Streaks, express orders and a saved best score give players more to chase.\n\nIn automated test rounds, staying under one house averaged about 2,800 points. Moving between houses and avoiding burglars averaged about 12,500.",
          "outcome": "Final version",
          "image": "assets/images/zepto-clash/final-mid-round.jpg"
        }
      ],
      "documents": [
        {
          "title": "From first idea to final game",
          "caption": "The full development document, with the notebook pages, the concept comparison, the first and final versions, and the scoring rules.",
          "file": "assets/files/zepto-clash-development.pdf",
          "pages": [
            {
              "src": "assets/images/zepto-clash/page-1.jpg",
              "caption": "Overview and brief"
            },
            {
              "src": "assets/images/zepto-clash/page-2.jpg",
              "caption": "The brief and idea 1"
            },
            {
              "src": "assets/images/zepto-clash/page-3.jpg",
              "caption": "Follow the Star and idea 2"
            },
            {
              "src": "assets/images/zepto-clash/page-4.jpg",
              "caption": "Create the Crib"
            },
            {
              "src": "assets/images/zepto-clash/page-5.jpg",
              "caption": "How the concept changed"
            },
            {
              "src": "assets/images/zepto-clash/page-6.jpg",
              "caption": "From first build to final version"
            },
            {
              "src": "assets/images/zepto-clash/page-7.jpg",
              "caption": "First and final versions compared"
            },
            {
              "src": "assets/images/zepto-clash/page-8.jpg",
              "caption": "Gameplay loop and scoring"
            },
            {
              "src": "assets/images/zepto-clash/page-9.jpg",
              "caption": "Visual design and details"
            }
          ]
        }
      ],
      "cover": "assets/images/zepto-clash/cover.jpg",
      "gallery": [
        {
          "src": "assets/images/zepto-clash/final-mid-round.jpg",
          "caption": "Mid-round: a dark house, a burglar and an express order"
        },
        {
          "src": "assets/images/zepto-clash/final-start.jpg",
          "caption": "The start of a round"
        }
      ],
      "links": []
    },
    {
      "id": "fzx",
      "title": "Yamaha FZ-X",
      "category": "vehicles",
      "type": "3D Vehicle Art",
      "year": "",
      "featured": false,
      "tools": ["Autodesk Maya", "Low-Poly Modelling", "Vehicle Art"],
      "summary": "Low-poly motorcycle asset modelled for a game art portfolio.",
      "intro": "A low-poly 3D recreation of the Yamaha FZ-X motorcycle, modelled in Autodesk Maya as a portfolio asset.",
      "description": "This project translates a real motorcycle into a stylized low-poly asset. The gallery shows an untextured clay view and finished material previews from several angles, from base modelling to presentation.",
      "cover": "assets/images/bike-render-01.webp",
      "gallery": [
        { "src": "assets/images/bike-render-01.webp", "caption": "Textured Yamaha FZ-X" },
        { "src": "assets/images/bike-render-02.webp", "caption": "Alternate view of the motorcycle" },
        { "src": "assets/images/bike-clay.webp", "caption": "Clay model / modelling stage" }
      ],
      "links": []
    },
    {
      "id": "weapons",
      "title": "Stylized Prop Collection",
      "category": "props",
      "type": "3D Game Assets",
      "year": "",
      "featured": false,
      "tools": ["Autodesk Maya", "Low-Poly Modelling", "Stylized Texturing"],
      "summary": "A collection of low-poly stylized props and fantasy weapons.",
      "intro": "A collection of low-poly stylized assets made in Maya for a second-year 3D asset creation project.",
      "description": "The set includes a guitar, a fantasy shield, a stylized sword and a hammer. The models explore readable silhouettes, simplified geometry and hand-painted-style surface treatment.",
      "cover": "assets/images/prop-sword.webp",
      "gallery": [
        { "src": "assets/images/prop-sword.webp", "caption": "Stylized fantasy sword" },
        { "src": "assets/images/prop-shield.webp", "caption": "Wolf-emblem shield" },
        { "src": "assets/images/prop-hammer.webp", "caption": "Stylized hammer" },
        { "src": "assets/images/prop-guitar.webp", "caption": "Stylized guitar" }
      ],
      "links": []
    },
    {
      "id": "characters",
      "title": "Character Design & Illustration",
      "category": "characters",
      "type": "2D Character Art",
      "year": "",
      "featured": false,
      "tools": ["Adobe Photoshop", "2D Character Design", "Digital Illustration"],
      "summary": "Anime-inspired character illustration and cartoon character lineup.",
      "intro": "Character design exercises made in Photoshop during the second year of study.",
      "description": "Combines an anime-inspired character portrait with a lineup of expressive cartoon characters, exploring silhouettes, costume choices, facial expressions, shape language and colour design.",
      "cover": "assets/images/character-anime.webp",
      "gallery": [
        { "src": "assets/images/character-anime.webp", "caption": "Anime-inspired character illustration" },
        { "src": "assets/images/character-lineup.webp", "caption": "Cartoon character lineup" }
      ],
      "links": []
    },
    {
      "id": "sculpting",
      "title": "3D Sculpting Studies",
      "category": "characters",
      "type": "3D Digital Sculpting",
      "year": "",
      "featured": false,
      "tools": ["ZBrush", "Digital Sculpting", "Organic Forms"],
      "summary": "Stylized characters, creatures and hard-surface sculpting exercises.",
      "intro": "Stylized character and prop sculpting studies made in ZBrush.",
      "description": "These studies explore organic forms, facial structure, stylized anatomy, surface detail and shape language — including a creature bust, a pumpkin face, a stylized pumpkin creature and a fantasy mask-like prop.",
      "cover": "assets/images/sculpt-creature.webp",
      "gallery": [
        { "src": "assets/images/sculpt-creature.webp", "caption": "Stylized creature bust" },
        { "src": "assets/images/sculpt-pumpkin.webp", "caption": "Pumpkin character sculpt" },
        { "src": "assets/images/sculpt-pumpkin-creature.webp", "caption": "Stylized pumpkin creature" },
        { "src": "assets/images/sculpt-mask.webp", "caption": "Fantasy mask sculpt" }
      ],
      "links": []
    },
    {
      "id": "gameui",
      "title": "Motorcycle Game HUD",
      "category": "ui",
      "type": "Game UI / UX Design",
      "year": "",
      "featured": false,
      "tools": ["Game UI Design", "HUD Design", "Visual Communication"],
      "summary": "HUD and menu design for Project Framebound, a motorcycle exploration and photography game.",
      "intro": "The HUD for Project Framebound, a game about riding a motorcycle and photographing the world around you. Made as a third-year game design project.",
      "description": "The riding HUD stays at the edges of the screen to keep the road clear. A curved compass points to fuel stops and photo spots, with the current objective on a paper note, a round minimap and a dial speedometer. Worn metal, parchment and gear shapes tie it to the bike.\n\nPhoto mode strips all of that away, leaving a framing grid, a zoom slider and a shutter button.\n\nMenus live on an in-game phone. The D-pad brings it up over the handlebars, with maps, profile, photos, missions and settings one step away.",
      "playables": [
        {
          "title": "Playtest the phone menu",
          "caption": "The first greybox of the menu, playable here. Use a controller, the keyboard, or click and tap.",
          "src": "prototypes/framebound-hud/index.html"
        }
      ],
      "videos": [
        {
          "title": "Phone menu prototype",
          "caption": "A recording of the greybox, showing controller navigation and how the screens connect.",
          "src": "assets/video/framebound-hud-prototype.mp4",
          "poster": "assets/images/framebound/prototype-poster.jpg"
        }
      ],
      "documents": [
        {
          "title": "UI artbook",
          "caption": "References, typeface, shape language, the full icon set and both gameplay screens.",
          "file": "assets/files/framebound-ui-artbook.pdf",
          "pages": [
            { "src": "assets/images/framebound/page-1.jpg", "caption": "Cover" },
            { "src": "assets/images/framebound/page-2.jpg", "caption": "References" },
            { "src": "assets/images/framebound/page-3.jpg", "caption": "Typeface" },
            { "src": "assets/images/framebound/page-4.jpg", "caption": "Design guide" },
            { "src": "assets/images/framebound/page-5.jpg", "caption": "Icons" },
            { "src": "assets/images/framebound/page-6.jpg", "caption": "Gameplay screen 1: riding" },
            { "src": "assets/images/framebound/page-7.jpg", "caption": "Gameplay screen 2: photo mode" }
          ]
        }
      ],
      "cover": "assets/images/game-ui.webp",
      "gallery": [
        { "src": "assets/images/game-ui.webp", "caption": "Motorcycle exploration game HUD" }
      ],
      "links": []
    },
    {
      "id": "room",
      "title": "Interior Level Environment",
      "category": "environments",
      "type": "3D Environment / Level Design",
      "year": "",
      "featured": false,
      "tools": ["3D Environment Art", "Level Design", "Lighting"],
      "summary": "Atmospheric interior environment created as a second-year project.",
      "intro": "A dark interior environment for a second-year level design project.",
      "description": "A compact interior with a workstation, wall-mounted elements and cool architectural lighting. Blue-white LED strips and a low camera angle create the atmosphere.",
      "cover": "assets/images/environment-room.webp",
      "gallery": [
        { "src": "assets/images/environment-room.webp", "caption": "Interior level environment" }
      ],
      "links": []
    }
  ],
  "motion": {
    "title": "Motion studies.",
    "intro": "Character animation for games — locomotion and combat cycles built to loop cleanly in-engine. Slow them down, step frame by frame and scrub through the timing.",
    "rig": {
      "name": "Cursed Arm — Maya Rig",
      "author": "marcwithk",
      "source": "Gumroad",
      "url": "https://marcwithk.gumroad.com/l/cursedarm",
      "note": "All animation is my own; the character rig was made by marcwithk and is available on Gumroad."
    },
    "processTitle": "The process.",
    "process": [
      { "title": "Planning", "text": "Studying reference and acting out each move, then sketching thumbnails to decide the key poses, timing and the feel of the action before touching the rig." },
      { "title": "Keying the poses", "text": "Blocking in the main key poses — contacts, passing positions, anticipation and impact — in stepped mode so the story of the motion reads clearly." },
      { "title": "Breakdowns", "text": "Adding breakdown poses between the keys to define arcs, weight shifts and how the body travels from one pose to the next." },
      { "title": "Splining", "text": "Switching to spline curves and cleaning the Graph Editor so the motion flows smoothly, with the cycles looping seamlessly from last frame to first." },
      { "title": "Polish", "text": "Refining spacing, overlap and follow-through on the hair, scarf and arms, fixing foot sliding and adding small details that make the character feel alive." }
    ],
    "learningsTitle": "What I learned.",
    "learnings": [
      { "title": "Timing & spacing", "text": "How the number of frames and the spacing between poses decide weight, speed and personality." },
      { "title": "Weight & balance", "text": "Keeping the centre of gravity over the feet and selling weight through the hips and contact poses." },
      { "title": "Clean loops", "text": "Building walk and run cycles that loop perfectly for use in a game engine." },
      { "title": "Overlapping action", "text": "Using follow-through and drag on secondary parts like the scarf and arms to add life." },
      { "title": "The Graph Editor", "text": "Reading and shaping animation curves to fix pops, smooth arcs and control easing." },
      { "title": "Working with a pro rig", "text": "Using IK/FK controls, switches and pickers efficiently on a production-quality character rig." }
    ]
  },
  "animations": [
    {
      "id": "walk",
      "title": "Walk Cycle",
      "category": "Locomotion",
      "description": "A looping walk cycle for a stylized sword-wielding game character.",
      "src": "animation/Walk Animation 1080p.mp4",
      "poster": "",
      "fps": 30,
      "tools": [],
      "featured": true
    },
    {
      "id": "run",
      "title": "Run Cycle",
      "category": "Locomotion",
      "description": "A looping run cycle for the same character.",
      "src": "animation/Run Animation 1080p.mp4",
      "poster": "",
      "fps": 30,
      "tools": [],
      "featured": false
    },
    {
      "id": "jump",
      "title": "Jump",
      "category": "Action",
      "description": "A jump animation from take-off through landing.",
      "src": "animation/Jump Animation 1080p.mp4",
      "poster": "",
      "fps": 30,
      "tools": [],
      "featured": false
    },
    {
      "id": "slash",
      "title": "Sword Slash",
      "category": "Combat",
      "description": "A sword slash attack animation.",
      "src": "animation/Slash Animation 1080p.mp4",
      "poster": "",
      "fps": 30,
      "tools": [],
      "featured": false
    }
  ],
  "settings": {
    "accent": "#f4b000",
    "formEndpoint": "",
    "github": { "owner": "j0rdin", "repo": "j0rdin.github.io", "branch": "main" }
  }
};
