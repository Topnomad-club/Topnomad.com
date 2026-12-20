export const routes=[
['canopy-coast','Canopy & Coast','Lagos & Benin Republic',5,'Nigeria|Benin','curated_tour_01','A quiet start in Lagos, followed by a road crossing into Benin. We check border requirements for each passport before scheduling the drive.'],
['makers-markets','Makers & Markets','Marrakech & Fez',6,'Morocco','campaign_morocco_art-720','Explore craft workshops in Marrakech and Fez. We arrange meeting points outside pedestrian lanes and leave room between visits.'],
['canal-and-calm','Canal and Calm','Cairo & the Nile',7,'Egypt','campaign_egypt_art-720','Pair Cairo’s museums with time beside the Nile. We schedule visits around the heat and confirm accessible entrances before arrival.'],
['rock-road','The Rock Road','Addis Ababa & Lalibela',7,'Ethiopia','step_02_plan_desktop','Begin in Addis Ababa. We review local travel conditions and the walking demands of Lalibela before agreeing on the onward route.'],
['china-handled','China, Handled','Guangzhou, Shenzhen & Shanghai',8,'China','campaign_china_lantern_hero-720','Set the pace around your business meetings. We check invitation paperwork and arrange language support, rail transfers and hotel arrivals.'],
['zanzibar-reset','Zanzibar Reset','Stone Town & East Coast',5,'Tanzania','campaign_zanzibar_art-720','Start in Stone Town and finish by the water. We plan the coast transfer around check-in and leave your beach days open.']
].map(([slug,name,place,days,countries,img,description])=>({slug,name,place,days,countries:String(countries).split('|'),img,description}))
