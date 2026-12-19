// Display snapshot from the daily USD feed, 19 December 2026. Preserve the quoted NGN equivalents.
export const rates={USD:1,NGN:1392.86101756,SGD:1.30215433}
export const usd=(ngn:number)=>ngn/rates.NGN
export const trips=[
['egypt','Egypt','April 2027','7 days',3000000,'egypt','campaign_egypt_cover','A slow week in Egypt','An early start at Giza leaves the afternoon free. Take a long lunch, wander Cairo or let the Nile set the pace.'],
['china','China travel services','Business, leisure & study','Visa support',300000,'china_lantern_hero','campaign_china_cover','The right paperwork for China','From a first visit to the Canton Fair, we help you choose the appropriate application route and organise your documents.'],
['morocco','Morocco','April 2027','7 days',3000000,'morocco','campaign_morocco_cover','Follow the scent of spice','Step through the medina in the morning, then slow down over mint tea in the shade of a courtyard.'],
['zanzibar','Zanzibar','April 2027','7 days',3000000,'zanzibar','campaign_zanzibar_cover','Barefoot. Phone on silent.','Leave space between Stone Town and the shore. We arrange the airport pickup and your stay around the time you need to settle in.'],
['thailand-malaysia-singapore','Thailand, Malaysia & Singapore','February 2027','11 days',6500000,'tms_skyline','package_01_malaysia_support','Three countries, one plan','Five days in Thailand, a day in Malaysia and five in Singapore. We connect the flights, stays and transfers.'],
['thailand-cambodia-vietnam','Thailand, Cambodia & Vietnam','Feb / Mar 2027','11 days',6500000,'tcv_stamps','package_02_cambodia_support','The group chat finally made it','Four days in Thailand, three in Cambodia and four in Vietnam. Tell us which mornings to leave open.'],
['cancun-cabo-san-lucas','Cancún & Cabo','April 2027','10 days',6500000,'cancun_cabo','package_03_cabo_cover','Two coastlines. One suitcase.','Split ten days between the Caribbean coast and Cabo San Lucas. We coordinate the crossing and help with the visa application.'],
['singapore-for-two','Singapore for two','February 2027','7 days',3999000,'singapore_for_two','campaign_singapore_hero','Meet me by the bay','Save an evening for the waterfront. Tell us what the two of you love and we’ll plan the rest around it.'],
['dubai-qatar-valentine','Dubai & Qatar','February 2027','7 days',6110000,'dubai_qatar','between_flight_desktop','Two cities. One love story.','An evening in Dubai, a quiet morning in Doha. We’ll help with flights, stays and time for two.']
].map(([slug,title,date,duration,amount,art,photo,heading,description])=>({slug:String(slug),title,date,duration,price:usd(Number(amount)),art:'/gpt_campaign_'+art+(slug==='china'?'':'_art')+'.webp',photo:'/gpt_'+photo+'.webp',heading,description}))
export const tiers=[
['The Getaway Gang',2000,5000,'Curated crew, solid comfort, zero stress.'],
['The Vibe Curators',5000,10000,'Elevated stays, private tables, full vibe.'],
['The Inner Circle',10000,0,'No limits, full access, treated like family.']
] as const
export const journeys=[
['Private travel','An itinerary with room for a change of heart.','there_traveller_desktop'],
['Family travel','A pace that works for grandparents and little ones alike.','standard_welcome_desktop'],
['Couples & celebrations','A table for two or a weekend with everyone you love.','blog_delegate_day'],
['Diaspora & homecoming','From arrivals to your family’s front door, with time to land.','blog_homecoming'],
['Business & institutions','Delegation logistics, rooming lists and a single point of contact.','step_02_plan_desktop'],
['Group travel','A shared plan with space to go your own way.','step_01_journey_desktop']]
export const stories=[
['homecoming','Homecoming','Give yourself a day to arrive','blog_homecoming','A flight home can come with a full calendar before you’ve even packed. Start with one appointment on arrival day, the person meeting you at the airport.','Send the driver’s name and meeting point to one relative. Ask them to keep everyone else updated if the flight changes. That leaves you free to collect your luggage and get your bearings.','Keep the first meal close to where you’re staying. Save the big welcome for tomorrow, when you can be present for it.'],
['lagos','City notes','Where to stay in Lagos starts with one question','blog_lagos','Where will you spend most of your mornings? Mark those places on a map before looking at hotel rooms. A good address can give you back hours of your trip.','For a family occasion, start with the venue. For work, use the first meeting of each day. Ask a local driver about those routes at the hours you plan to travel.','Once you have a neighbourhood, compare rooms. A quiet floor, a reliable pickup spot and breakfast before your first appointment can matter more than the view.'],
['delegations','Group travel','The most useful hour on a delegation trip','blog_delegate_day','Leave an hour between the final meeting and dinner. A group rarely leaves a room all at once. Someone needs a call home, a change of shoes or a few quiet minutes.','Give the driver a clear meeting point and send a short message with the departure time. Appoint one contact to coordinate changes so the whole group does not have to follow every update.','Keep a nearby dinner option in reserve. If the day runs long, a shorter drive can be the difference between another obligation and a good evening.']]
