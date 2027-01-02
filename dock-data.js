/* =====================================================================
   GIO'S DOCK — the catalog behind gios-hub.vercel.app
   ---------------------------------------------------------------------
   Every app we build, every website, every tool/subscription and every
   course lives here as ONE line. The hub renders everything from this.

   To add something: copy a line, give it a unique id, push to main.
   (Edits Gio makes inside the hub itself sync on top of these defaults.)

   Fields
     id     unique slug
     n      name
     d      one-line description (plain English)
     u      link (relative = a page on the hub, http = outside)
     k      kind: app | site | tool | util (free quick utility: downloaders, converters, generators) | course | design
     b      businesses: sdlr | svm | ksh | standby | mts | personal
     cl     client brand (optional): shows that client's logo on the card, e.g. cl:'swo'
     i      emoji icon (our own stuff)          dom  domain for a real logo (tools)
     c      card color (company items show the company's logo + color instead; see DOCK_BIZ bg/logo/mark)
     p      price: [amount, 'mo'|'yr'|'life'] | 'free' | 'usage' | 'incl' (comes with another plan) | null (unknown, needs a price)
     s      status chip: live | preview | local | building
     ours   true = we built it
     add    date it joined the dock (drives "Recently added")
     note   optional small print
     g      designs only: the section it files under, so a business's designs group into print / online / brand
            (signs | handouts | apparel | wrap | online | brand; same keys as `cat` in designs.html)
     th     designs only: tile picture, an 800 x 600 JPG in design-thumbs/ (also used by the Design Gallery)
     r      optional: role tabs it shows under on its business page, e.g. r:['admin'] (lands in that tab's "More" until placed)

   ROLE TABS (DOCK_ROLES, below DOCK_CLIENTS): a business page split by the job someone is doing
   (SDLR: Marketing / Estimator / Admin = front desk). Each role lists `groups` (sections, top to bottom); a group's
   `ids` are tiles, and '@name' puts a box (a folder from `folders`) there instead. A box is one tile that opens
   to what is inside it, so related things (all the video scripts) stay together. Designs file into boxes by `g`
   on their own. Anything for a role that is not placed lands in a "More" section at the bottom, so nothing hides.
   Share a tab with #<business>/<role> (gios-hub.vercel.app/#sdlr/admin), a box with #sdlr/marketing/video-scripts.
   When something new is built for one of those jobs, add its id to the right group or box.
   ===================================================================== */

window.DOCK_BIZ = [
  { id:'sdlr',     n:'San Diego Landscape', short:'SDLR',     c:'#9fb56a', key:'1', bg:'#3b4a30', logo:'brand/sdlr-logo.png', mark:'brand/sdlr-mark.png' },
  { id:'svm',      n:'Shift Vision Media',  short:'SVM',      c:'#29abe2', key:'2', bg:'#0f1d27', logo:'brand/svm-logo.png', mark:'brand/svm-mark.png' },
  { id:'ksh',      n:'KSH Construction',    short:'KSH',      c:'#3f97d3', key:'3', bg:'#0f2a44', logo:'brand/ksh-logo.png', mark:'brand/ksh-mark.png' },
  { id:'standby',  n:'Standby Pro',         short:'Standby',  c:'#c9a86a', key:'4', bg:'#2b2417', word:'STANDBY PRO' },
  { id:'mts',      n:'Made to Serve',       short:'MTS',      c:'#e2725b', key:'5', bg:'#1E3250', logo:'brand/mts-logo.png', mark:'brand/mts-mark.png' },
  { id:'personal', n:'Personal',            short:'Personal', c:'#ff8a3c', key:'6' }
];

/* Client brands: an item with cl:'<id>' shows that client's logo instead of the business it's filed under */
window.DOCK_CLIENTS = [
  { id:'swo', n:'Starts With One Properties', short:'SWO', bg:'#000000', logo:'brand/swo-logo.png', mark:'brand/swo-mark.png', lw:'80%', lh:'62%' }
];

/* Role tabs on a business page: who is using the hub right now. See the header for how it works. */
window.DOCK_ROLES = {
  sdlr: {
    /* Boxes: one tile on the page that opens to the things inside it (#sdlr/marketing/video-scripts).
       ids = what is inside, parts = the same split into labelled sections, g = also every design with that g
       (so new designs file themselves). everything:true also folds it on the Everything tab. */
    folders: {
      'video-scripts': { n:'Video scripts', i:'\u{1F4DC}', d:'Every script we film from, in one place: ads, trust videos and social posts', everything:true, parts:[
        { n:'Ads', d:'Scripts for paid Facebook and Instagram video ads', ids:['sdlr-nc-ads','sdlr-ad-scripts'] },
        { n:'Trust videos & VSL', d:'The longer videos that explain how we work', ids:['sdlr-video-system'] },
        { n:'Social posts', d:'Short videos for the feed, with a filming calendar and a teleprompter', ids:['sdlr-video-playbook'] } ] },
      'shoot-edit':   { n:'Shoot & edit', i:'\u{1F3A5}', d:'Camera settings, the color look, quick edits and the logo animations', ids:['color-pipeline','capcut','sdlr-logo-animations'] },
      'youtube':      { n:'YouTube', i:'\u{25B6}\u{FE0F}', d:'Gio’s channel: the playbook, channel art and thumbnails', ids:['youtube-playbook','youtube-channel-art','sdlr-youtube-thumbs'] },
      'phone-lines':  { n:'Tracking phone lines', i:'\u{260E}\u{FE0F}', d:'The yard sign and door hanger numbers, so every call from print gets counted', ids:['sdlr-yard-sign-number','sdlr-door-hanger-number'] },
      'seo-tools':    { n:'More SEO tools', i:'\u{1F50E}', d:'Heatmaps, speed checks, search ideas and the review widgets', ids:['clarity','pagespeed','answerthepublic','featurable'] },
      'signs':        { n:'Signs & banners', i:'\u{1FAA7}', d:'Yard signs, metal signs and fence banners', g:'signs' },
      'handouts':     { n:'Cards & handouts', i:'\u{1F4C7}', d:'Business cards, door hangers, the leave-behind kit and the handout set', g:'handouts' },
      'apparel':      { n:'Shirts & uniform', i:'\u{1F455}', d:'Work shirts, the uniform and the lifestyle tees', g:'apparel' },
      'wrap':         { n:'Car wrap', i:'\u{1F697}', d:'The Model Y wrap and its site plan artwork', g:'wrap' },
      'print-shops':  { n:'Print shops & QR codes', i:'\u{1F5A8}\u{FE0F}', d:'Where print gets ordered and where the QR codes are made', ids:['gotprint','signs-com','qr-generator'] },
      'downloaders':  { n:'Video downloaders', i:'\u{2B07}\u{FE0F}', d:'Save a video from YouTube, Facebook or Instagram', ids:['snapyt','snapsave','saveclip'] },
      'renders':      { n:'Concept renders', i:'\u{1F5BC}\u{FE0F}', d:'Make the homeowner’s concept render. Use the Magnific web app, where the unlimited plan applies', ids:['magnific','freepik'] },
      'more-estimate':{ n:'More estimate tools', i:'\u{1F9EE}', d:'The site workup intake and the pricing page', ids:['sdlr-intake','sdlr-estimator'] }
    },
    /* How a tile reads on the role tabs, when it should read differently there (Everything keeps the original) */
    as: {
      'ghl':      { n:'GoHighLevel', u:'https://app.shiftvisionmedia.com/v2/location/CVZdDtC80vAZqJwSMWZc/dashboard', d:'SDLR’s leads, calls, texts, calendar and pipeline. On a phone, use the GoHighLevel app' },
      'gws-sdlr': { n:'SDLR email', u:'https://mail.google.com', d:'The team inboxes on Google Workspace' },
      'sdlr-video-system': { n:'Trust Video Scripts', d:'The Process VSL and 8 more. Copy sends just the spoken words to the teleprompter' },
      'sdlr-video-playbook': { n:'Social Video Scripts', d:'20 short videos for the feed: read one, record it with the teleprompter, mark it filmed. Includes the 30-day filming calendar' },
      'sdlr-nc-ads': { n:'North County Ad Scripts', d:'Front and back yard ad scripts, the best combinations, the test plan and a teleprompter' }
    },
    roles: [
      { id:'marketing', n:'Marketing', i:'\u{1F4E3}', d:'Ads, social, SEO, video, print and the website',
        who:'For whoever runs the ads, posts, website, video and print. Start at the top and work down.',
        kinds:['design'],
        as:{ 'ghl':{ d:'Feed posts get scheduled here, in the Social Planner. Leads and the pipeline live here too' } },
        groups:[
          { n:'Start here', start:true, d:'Day one: read the brand guide. After that, these two are the weekly job: post this week’s content, then share it in the Facebook groups.', ids:['sdlr-brand-guide','sdlr-this-week','sdlr-fb-groups'] },
          { n:'Social media', d:'The 90-day posting plan and the accounts we post from.', ids:['sdlr-social','sdlr-social-covers','ghl','instagram','linkedin'] },
          { n:'Video', d:'Finished videos are in SDLR Videos, ready to watch and share. Every script is in one box: pick one and film it from the teleprompter.', ids:['sdlr-videos','@video-scripts','@shoot-edit','@youtube'] },
          { n:'Ads & leads', d:'How the Google and Facebook ads are doing, where to change them, and where each lead came from. The ad scripts are in Video.', ids:['sdlr-ads-live','google-ads','meta-ads','fb-leads','sdlr-lead-map','@phone-lines'] },
          { n:'Website & SEO', d:'The website has one job: come up first on Google for pergolas and full backyard remodels.', ids:['site-sdlr','sdlr-design-studio','sdlr-page-one','sdlr-seo','gsc','ga4','@seo-tools'] },
          { n:'Print & designs', d:'Each design opens on its final version, with the print files inside.', ids:['sdlr-light-collection','sdlr-gallery','sdlr-door-routes','@signs','@handouts','@apparel','@wrap','@print-shops','sdlr-design-wall','sdlr-email-signatures'] },
          { n:'Referrals & networking', d:'BNI, 1-to-1 meetings and the card people save to their phone.', ids:['sdlr-bni','bni-connect','sdlr-deck','sdlr-ecard'] },
          { n:'Photos & images', d:'Before and after photos that line up, images and renders, and saving videos from social media.', ids:['same-spot','magnific','freepik','@downloaders'] }
        ] },
      { id:'estimator', n:'Estimator', i:'\u{1F4D0}', d:'Site visits, estimates, proposals and job costs',
        who:'For whoever walks the yard, prices the job and sends the proposal.',
        groups:[
          { n:'Start here', start:true, d:'Every estimate is written in Proposals: type or talk the job, it writes it in the house style, and the client gets a link to accept, ask for changes or decline. Review it live with every decision maker. The lead and the booked visit are in GoHighLevel.', ids:['sdlr-proposals','sdlr-estimate-pro','ghl','gcal'] },
          { n:'At the visit', d:'Take the before photos, show the work, and leave something behind.', ids:['sdlr-yard-designer','sdlr-site-mapper','same-spot','sdlr-leave-behind-kit','sdlr-light-handouts','sdlr-business-card','sdlr-ecard','site-sdlr'] },
          { n:'After the visit', d:'Concept renders, what the job really cost, and the other estimate tools.', ids:['@renders','sdlr-lorena-walkthrough','tally','@more-estimate'] }
        ] },
      { id:'admin', n:'Admin', i:'\u{260E}\u{FE0F}', d:'Front desk: new leads, the first call, booking and the phones',
        who:'For whoever answers the phone. Start with the First Call Guide.',
        groups:[
          { n:'Start here', start:true, d:'The guide covers every new lead, from the first five minutes to a booked consultation. GoHighLevel is where the leads, calls, texts and calendar live.', ids:['sdlr-first-call','ghl'] },
          { n:'Leads & phones', d:'New Facebook leads, every lead on a map, and the tracking numbers.', ids:['fb-leads','sdlr-lead-map','@phone-lines'] },
          { n:'Office', d:'Calendar, email, documents and receipts.', ids:['gcal','gws-sdlr','gdocs','tally','sdlr-books','sdlr-email-signatures'] },
          { n:'Send to callers', d:'The website and the tap-to-save business card.', ids:['site-sdlr','sdlr-ecard'] }
        ] }
    ]
  }
};

window.DOCK_ITEMS = [
  /* ---------------- SDLR · our apps ---------------- */
  { id:'sdlr-videos', n:'SDLR Videos', d:'Watch and share the new SDLR videos: the estimate and design explainers, the two thank-you videos, Concept Render vs. 3D Design and the Next Year ad', u:'sdlr-videos.html', k:'app', b:['sdlr'], i:'\u{1F3AC}', c:'#2E382B', ours:true, s:'live', p:'free', add:'2027-01-01' },
  { id:'sdlr-books', n:'Books', d:'SDLR monthly bookkeeping: upload SDLR bank and card statements, it sorts every line into Mike\'s categories, shows the P&L and overviews, and fills the SDLR Google Sheet', u:'sdlr-books.html', k:'app', b:['sdlr'], i:'\u{1F4D2}', c:'#2E382B', ours:true, s:'live', p:'free', add:'2026-12-22', r:['admin'] },
  { id:'sdlr-first-call', n:'First Call Guide', d:'Front desk: what to do the minute a lead comes in, the first call script word for word, booking the consultation, what to log after, which phone line is which and quick answers for callers', u:'sdlr-first-call.html', k:'app', b:['sdlr'], i:'\u{260E}\u{FE0F}', c:'#2E382B', ours:true, s:'live', p:'free', add:'2026-11-30' },
  { id:'sdlr-ads-live', n:'Ads Live', d:'Live Google Ads numbers for SDLR: spend, clicks, leads, cost per lead, what people searched and ad approvals. Updates every hour; passcode protected', u:'sdlr-ads.html', k:'app', b:['sdlr'], i:'\u{1F4C8}', c:'#2f3d2a', ours:true, s:'live', p:'free', add:'2026-11-12' },
  { id:'sdlr-yard-designer', n:'Yard Designer', d:'Build a measured 3D front or back yard: type the address, match the real house, pick what goes in, then share a walk-through link, pictures, video or a PDF book, and print measured build plans for the crew. Can also start from a drone photo with taped sizes, or a designer\'s plan, and list the amounts', u:'yard-designer/', k:'app', b:['sdlr'], i:'🌿', c:'#2e382b', ours:true, s:'live', p:'free', add:'2027-01-01', note:'Yards save in the browser you make them in. Use Save file to move one to another computer' },
  { id:'sdlr-site-mapper', n:'Site Mapper', d:'Drone mapping for site visits: type the address, it pulls the lot lines and plans the Air 2S flight, then turns the photos into a 3D model you can measure, a site plan PDF and a SketchUp file', u:'http://localhost:4380', k:'app', b:['sdlr'], i:'🛰️', c:'#2e382b', ours:true, s:'local', p:'free', add:'2026-12-21', note:'Runs on the Mac Studio only: open SDLR Site Mapper from Applications first. Not yet tested on a real flight' },
  { id:'sdlr-design-studio', n:'Design Studio', d:'3D backyard and front yard builder for homeowners: pick a style, change the pool, patio, driveway, walkway, planting, lighting and more, see it day or night, then email the design to yourself', u:'', k:'app', b:['sdlr'], i:'🏡', c:'#2e382b', ours:true, s:'building', add:'2026-12-06', note:'Private test version only, not public yet. Prices in it are placeholders' },
  { id:'swo-ledger', n:'One Ledger', d:'Starts With One Properties: every investment property\u2019s money in one place \u2014 rent, mortgages, insurance, contractor payments, receipts, ARV history and profit per deal. Live and shared across every phone and computer; each person signs in with their name + PIN', u:'https://swo-ledger.shiftvisionphotos.workers.dev', k:'app', b:['svm'], cl:'swo', i:'\u{1F3E0}', c:'#b8923d', ours:true, s:'live', p:'free', add:'2026-11-14', note:'Client app for Starts With One (SVM client). Cloudflare Worker + D1; source ~/Projects/swo-ledger, repo gio483/swo-ledger' },
  { id:'tally', n:'Tally', d:'Snap receipts and client checks, AI reads them, tag each to a project: what every job cost, what each client paid and still owes', u:'https://tally.shiftvisionphotos.workers.dev', k:'app', b:['sdlr','svm'], i:'🧾', c:'#1f6f4f', ours:true, s:'live', add:'2026-11-02' },
  { id:'same-spot', n:'Same Spot', d:'Before/after camera: shows the old photo over the live view so every progress and after shot matches the before exactly, then makes post images and wipe videos', u:'https://same-spot.shiftvisionphotos.workers.dev', k:'app', b:['sdlr','svm'], i:'📸', c:'#2c3a24', ours:true, s:'live', add:'2026-11-02' },
  { id:'sdlr-proposals', n:'Proposals', d:'The 5-minute estimate: type or talk the job, Claude writes it in the house style, one tap texts and emails the client a link to accept, ask for changes or decline, and GoHighLevel updates itself', u:'https://sdlr-proposals.shiftvisionphotos.workers.dev', k:'app', b:['sdlr'], i:'📄', c:'#2f3d33', ours:true, s:'live', p:'usage', add:'2026-11-02' },
  { id:'sdlr-lorena-walkthrough', n:'David Kendall · Lorena Lane Walk-Through', d:'A client backyard design you can walk through two ways: a guided tour of 13 real-life views with the design drawing one tap away, or a full screen 3D yard you move around in like a game. Version 3. Send the client this link', u:'lorena-lane-walkthrough-v3.html', k:'app', b:['sdlr'], i:'\u{1F9ED}', c:'#2E382B', ours:true, s:'live', p:'free', add:'2026-12-30' },
  { id:'sdlr-estimate-pro', n:'Estimate Pro', d:'The new estimate tool built in GoHighLevel AI Studio: estimates with add-ons and a live total, view tracking and follow-ups, and the CSLB contract and change orders sent for signature in GoHighLevel. Sending turns on after the first real test', u:'https://sdlr-estimate-pro.vibepreview.app', k:'app', b:['sdlr'], i:'🧾', c:'#2f3d33', ours:true, s:'preview', p:'incl', add:'2026-12-21' },
  { id:'sdlr-geogrid', n:'Rank Grid', d:'Checks where SDLR comes up on Google from 81 points across East County, so we measure our own local rankings instead of being sent screenshots of them. Free to run', u:'', k:'app', b:['sdlr'], i:'📍', c:'#38472e', ours:true, s:'local', p:'free', add:'2026-11-07', note:'Mac CLI in ~/Projects/sdlr-geogrid. python3 geogrid.py scan' },
  { id:'sdlr-lead-map', n:'Lead Map', d:'Every lead on a live map by area, value and source', u:'sdlr-lead-map.html', k:'app', b:['sdlr'], i:'🗺️', c:'#34442a', ours:true, add:'2026-09-09' },
  { id:'sdlr-fb-groups', n:'Facebook Groups', d:'Which community group to post in today, its rules, the photo to save and the caption to copy. Check it off once posted', u:'sdlr-fb-groups.html', k:'app', b:['sdlr'], i:'\u{1F465}', c:'#36472f', ours:true, s:'live', p:'free', add:'2026-11-13' },
  { id:'sdlr-door-routes', n:'Door Routes', d:'Walking routes for door hangers and postcards in Eastlake Trails and Del Cerro: a map, the streets and a checklist', u:'sdlr-door-routes.html', k:'app', b:['sdlr'], i:'\u{1F6AA}', c:'#36472f', ours:true, s:'live', p:'free', add:'2026-12-06' },
  { id:'sdlr-this-week', n:"This Week's Posts", d:'Download the image, copy the caption, schedule it', u:'sdlr-this-week.html', k:'app', b:['sdlr'], i:'📲', c:'#3b4a2c', ours:true, add:'2026-06-25' },
  { id:'sdlr-estimator', n:'Estimator', d:'Price jobs and generate client estimates', u:'sdlr-estimator.html', k:'app', b:['sdlr'], i:'🧮', c:'#40502f', ours:true, add:'2026-06-01' },
  { id:'sdlr-intake', n:'Job Intake', d:'Capture site details for an estimate', u:'sdlr-intake.html', k:'app', b:['sdlr'], i:'📝', c:'#465634', ours:true, add:'2026-06-01' },
  { id:'sdlr-bni', n:'BNI Outreach', d:'358 referral partners. Call, text and track every 1-to-1', u:'sdlr-bni-outreach.html', k:'app', b:['sdlr'], i:'🤝', c:'#4b5a36', ours:true, add:'2026-08-20' },
  { id:'sdlr-social', n:'90-Day Social', d:'The social content calendar', u:'sdlr-social-dashboard.html', k:'app', b:['sdlr'], i:'📅', c:'#3a4a33', ours:true, add:'2026-06-01' },
  { id:'sdlr-seo', n:'SEO Grid', d:'Local rank-tracking grid', u:'sdlr-seo-tracker.html', k:'app', b:['sdlr'], i:'📍', c:'#2e3e2c', ours:true, add:'2026-06-01' },
  { id:'sdlr-page-one', n:'Page One Plan', d:'The plan to rank #1 for pergolas and full backyard remodels', u:'sdlr-page-one-plan.html', k:'app', b:['sdlr'], i:'🥇', c:'#35472f', ours:true, add:'2026-09-23' },
  { id:'sdlr-video-playbook', n:'Video Playbook', d:'20 scripts, batch plan and a 30-day filming calendar', u:'sdlr-video-playbook.html', k:'app', b:['sdlr'], i:'🎬', c:'#4a3f2a', ours:true, add:'2026-07-15' },
  { id:'sdlr-video-system', n:'Video System', d:'9 scripts in one place, The Process VSL and 8 more, with a Copy button that sends just the spoken words to the teleprompter', u:'sdlr-video-system.html', k:'app', b:['sdlr'], i:'🎞️', c:'#4f442d', ours:true, add:'2026-09-13' },
  { id:'sdlr-ad-scripts', n:'Founder-Led Ad Scripts', d:'Ad scripts Gio reads to camera', u:'sdlr-ad-scripts.html', k:'app', b:['sdlr'], i:'🎙️', c:'#544830', ours:true, add:'2026-08-27' },
  { id:'sdlr-nc-ads', n:'North County Ads', d:'Front and back yard ad scripts, best combos, test plan, teleprompter', u:'sdlr-north-county-ads.html', k:'app', b:['sdlr'], i:'🎯', c:'#5a4c33', ours:true, add:'2026-10-08' },

  /* ---------------- SDLR · designs ----------------
     g = the section it files under (same keys as the Design Gallery: signs | handouts | apparel | wrap | online | brand)
     th = its tile picture (800 x 600 JPG in design-thumbs/). Lines stay in this order on the SDLR page. */
  /* print · signs & banners */
  { id:'sdlr-coroplast-sign', n:'Coroplast Yard Sign', d:'Two-sided 24 \u00d7 18 coroplast jobsite sign, final v10 (Nov 25) = the approved v8 with the yard sign number 613-2201 and QRs to the yard sign page (BACKYARD / FRONT YARD faces, Forest website band); layered Illustrator file + print PDFs, about $7\u20139 a sign; printed Nov 2026', u:'sdlr-coroplast-sign.html', k:'design', g:'signs', th:'design-thumbs/sdlr-coroplast-sign.jpg', b:['sdlr'], i:'\u{1FAA7}', c:'#2E382B', ours:true, add:'2026-11-22' },
  { id:'sdlr-metal-sign', n:'Metal Yard Sign', d:'36 \u00d7 24 aluminum jobsite sign + 36 \u00d7 6 rider (number + QR) for the JustSignFrames H-frames: BACKYARD / FRONT YARD faces, full-width website; final v6 = the v4 cream top, number 613-2201, two-sided rider with backyard / front yard QRs (Nov 25); layered Illustrator file + print PDFs, about $169 a set; panels printed Nov 2026; v7 (Dec 8) = new 36 \u00d7 6 rider with a bigger number and QR', u:'sdlr-metal-sign.html', k:'design', g:'signs', th:'design-thumbs/sdlr-metal-sign.jpg', b:['sdlr'], i:'\u{1FAA7}', c:'#2E382B', ours:true, add:'2026-11-23' },
  { id:'sdlr-fence-banner', n:'Fence Banner', d:'10 \u00d7 5 or 8 \u00d7 4 ft jobsite fence banner, reused from job to job: \u201cBackyard in progress\u201d, a high-res full-backyard photo and the sign number 613-2201 (final v7, Nov 26); print-ready PDFs with bleed, mesh vinyl; printed Nov 2026; a light v8 on cream (Dec 4) is in for review', u:'sdlr-fence-banner.html', k:'design', g:'signs', th:'design-thumbs/sdlr-fence-banner.jpg', b:['sdlr'], i:'\u{1F3F3}\u{FE0F}', c:'#4E5D4A', ours:true, add:'2026-11-21' },
  { id:'sdlr-yard-signs', n:'Yard Signs (October)', d:'The October yard sign, printed with the main line 613-2511. Do not reprint: the Coroplast Yard Sign v10 replaces it', u:'sdlr-yard-signs.html', k:'design', g:'signs', th:'design-thumbs/sdlr-yard-signs.jpg', b:['sdlr'], i:'🪧', c:'#2f4a2a', ours:true, add:'2026-10-23' },
  /* print · cards & handouts */
  { id:'sdlr-business-card', n:'Business Card', d:'FINAL two-sided business card for Gio and Mike: the pen-and-ink backyard garden plan tone-on-tone on deep green with the gold logo in the pool (foil-ready), a name-first back with CSLB number and a small QR; layered Illustrator file and print PDFs; a light v4 with a cream front (Dec 4) is in for review', u:'sdlr-business-card.html', k:'design', g:'handouts', th:'design-thumbs/sdlr-business-card.jpg', b:['sdlr'], i:'\u{1F4C7}', c:'#2E382B', ours:true, add:'2026-11-21' },
  { id:'sdlr-door-hanger', n:'Door Hanger', d:'FINAL 4.25 \u00d7 11 door hanger, backyard on the front and front yard on the back; v9 (Nov 26) has its own number 613-2855, a QR to sandiegolandscaperemodeling.com/door, and the back photo moved below GotPrint\u2019s hole; brand Forest green, printed-mailer look with a cream back; layered Illustrator file + CMYK printer PDFs; the v9 run printed dark, so a light v10 on cream (Dec 4) is in for review', u:'sdlr-door-hangers.html', k:'design', g:'handouts', th:'design-thumbs/sdlr-door-hangers.jpg', b:['sdlr'], i:'\u{1F6AA}', c:'#4E5D4A', ours:true, add:'2026-11-21' },
  { id:'sdlr-leave-behind-kit', n:'Leave-Behind Kit', d:'Consultation leave-behind: 9 \u00d7 12 pocket folder (note from your project manager), 12-page saddle-stitched booklet (why SDLR + five-worries table, how we build + materials, the six steps, our work, care after we finish), nothing personalised; page-turning flipbook of the booklet and folder; layered Illustrator + CMYK PDFs; v8 (Dec 4): the light version on cream with daylight photos, same words as v7', u:'sdlr-leave-behind-kit.html', k:'design', g:'handouts', th:'design-thumbs/sdlr-leave-behind-kit.jpg', b:['sdlr'], i:'\u{1F4C2}', c:'#2E382B', ours:true, add:'2026-11-22' },
  { id:'sdlr-light-handouts', n:'Handout Set', d:'Five new light print pieces (Dec 4): thank-you note card, referral card, review card, services one-sheet and the Before we visit guide; first drafts with print PDFs, nothing ordered', u:'sdlr-light-handouts.html', k:'design', g:'handouts', th:'design-thumbs/sdlr-light-handouts.jpg', b:['sdlr'], i:'\u{1F4C4}', c:'#2E382B', ours:true, add:'2026-12-05' },
  /* print · shirts & uniform */
  { id:'sdlr-uniform', n:'SDLR Uniform: Tee + Cap', d:'FINAL Black + Gold: black heavyweight tee (gold SDLR logo on the chest; Designed in San Diego plan + logo + website on the back) and black cap with a woven gold-on-black logo patch, for upper management, friends and family; layered Illustrator file, one-ink printer PDF, mockups; not ordered', u:'sdlr-uniform.html', k:'design', g:'apparel', th:'design-thumbs/sdlr-uniform.jpg', b:['sdlr'], i:'\u{1F9E2}', c:'#1F1F1F', ours:true, add:'2026-11-23' },
  { id:'sdlr-shirts', n:'Shirts', d:'FINAL SDLR shirts as printed, rebuilt in Illustrator with live type: the black tee set (round badge on the chest; arch, big badge and billboard backs) and the orange safety crew shirt, also in the Forest print green; layered .ai files and printer PDFs', u:'sdlr-shirts.html', k:'design', g:'apparel', th:'design-thumbs/sdlr-shirts.jpg', b:['sdlr'], i:'\u{1F455}', c:'#2E382B', ours:true, add:'2026-11-22' },
  { id:'sdlr-outdoor-living-club', n:'Outdoor Living Club', d:'Lifestyle tee line from SDLR, 16 designs, the SDLR logo on every shirt (v3) (club crest, golden hour, pool day, pool section, materials library, house rules, topography, sundial, supper club\u2026) for friends, family, clients, referral partners and the community; layered Illustrator files, lifestyle mockups, print PDFs', u:'sdlr-outdoor-living-club.html', k:'design', g:'apparel', th:'design-thumbs/sdlr-outdoor-living-club.jpg', b:['sdlr'], i:'\u{1F3D6}\u{FE0F}', c:'#2E382B', ours:true, add:'2026-11-22' },
  /* print · car wrap */
  { id:'sdlr-model-y-wrap', n:'Model Y Wrap', d:'Company-car wrap design for the Juniper Model Y: newest concept Agave (warm white with a bold green and gold agave), plus House Car (midnight green flake, one gold SDLR crest per side, phone and website on the back) and Midnight (small gold lettering, monogram badge) plus Duotone, Pergola Shade and the metallic green versions; flat-lay template, print PDF, 3D mockups and realistic street photos', u:'sdlr-model-y-wrap.html', k:'design', g:'wrap', th:'design-thumbs/sdlr-model-y-wrap.jpg', b:['sdlr'], i:'\u{1F697}', c:'#18291F', ours:true, add:'2026-11-21' },
  { id:'sdlr-wrap-siteplan', n:'Wrap Site Plan', d:'Pen-and-ink aerial site plan for the Model Y wrap \u2014 tone-on-tone vector line art across the rear doors and quarter, plus a 4:3 backyard, a Rancho Santa Fe estate and its planted backyard, no wording', u:'sdlr-wrap-siteplan.html', k:'design', g:'wrap', th:'design-thumbs/sdlr-wrap-siteplan.jpg', b:['sdlr'], i:'\u{1F58B}\u{FE0F}', c:'#1E3E33', ours:true, add:'2026-11-19' },
  /* online & video */
  { id:'youtube-channel-art', n:'YouTube Channel Art', d:'Banner and watermark for Gio’s YouTube channel: “Building in Public” over a Coronado Islands sunset from his own drone clip, with the four pillars: business, faith, cars, community. Live on the channel', u:'youtube-channel-art.html', k:'design', g:'online', th:'design-thumbs/youtube-channel-art.jpg', b:['sdlr','svm','personal'], i:'\u{1F4FA}', c:'#1b1e19', ours:true, s:'live', p:'free', add:'2026-11-29' },
  { id:'youtube-playbook', n:'YouTube Playbook', d:'Gio’s YouTube plan: what was fixed on the channel, a plain-English crash course, the next 9 episodes, Shorts ideas, how to turn one video into posts everywhere, a live-stream calendar every other Thursday and a 30-day checklist', u:'youtube-playbook.html', k:'app', b:['personal','svm','sdlr'], i:'\u{1F3A5}', c:'#2e382b', ours:true, s:'live', p:'free', add:'2026-11-29', note:'Source in Drive 02 Clients/gio/marketing/youtube' },
  { id:'sdlr-youtube-thumbs', n:'YouTube Thumbnails', d:'Thumbnails for Gio’s YouTube channel. Episode 01 (first $100K contract): newest is D, “$100K” in front of a large mansion (Gio’s pick, made in Magnific); also A “$100,000 · 6 months in”, B “NO ADS.” and C the La Jolla oceanfront mansion', u:'sdlr-youtube-thumbs.html', k:'design', g:'online', th:'design-thumbs/sdlr-youtube-thumbs.jpg', b:['sdlr','svm'], i:'\u{1F3AC}', c:'#1b1e19', ours:true, s:'preview', p:'free', add:'2026-11-27' },
  { id:'sdlr-logo-animations', n:'Logo Animations', d:'Three animated SDLR logo stings for the front and end of videos \u2014 intro and outro, landscape and vertical, ready-to-drop MP4 plus transparent ProRes for laying over footage', u:'sdlr-logo-animations.html', k:'design', g:'online', th:'design-thumbs/sdlr-logo-animations.jpg', b:['sdlr'], i:'\u{1F3AC}', c:'#3a4a2e', ours:true, s:'live', p:'free', add:'2026-11-09' },
  { id:'sdlr-ecard', n:'Digital E-Card', d:'Tap-to-save business card for SDLR; a light v2 (Dec 4) is in for review', u:'sdlr-ecard.html', k:'design', g:'online', th:'design-thumbs/sdlr-ecard.jpg', b:['sdlr'], i:'💳', c:'#3d3524', ours:true, add:'2026-07-08' },
  { id:'sdlr-email-signatures', n:'Email Signatures', d:'Light email signatures for Gio, Michael and the office with a Book a Consultation button; copy and paste into Gmail', u:'sdlr-email-signatures.html', k:'design', g:'online', th:'design-thumbs/sdlr-email-signatures.jpg', b:['sdlr'], i:'\u{2709}\u{FE0F}', c:'#2E382B', ours:true, add:'2026-12-05' },
  { id:'sdlr-social-covers', n:'Social Covers', d:'Facebook cover, LinkedIn banner and nine Instagram Highlight covers in the light look; nothing uploaded yet', u:'sdlr-social-covers.html', k:'design', g:'online', th:'design-thumbs/sdlr-social-covers.jpg', b:['sdlr'], i:'\u{1F5BC}\u{FE0F}', c:'#2E382B', ours:true, add:'2026-12-05' },
  { id:'sdlr-deck', n:'1-to-1 Deck', d:'The story, the work and the $200K mortgage play, for networking meetings', u:'sdlr-deck.html', k:'design', g:'online', th:'design-thumbs/sdlr-deck.jpg', b:['sdlr'], i:'🖼️', c:'#6b5a3a', ours:true, add:'2026-08-20' },
  /* brand */
  { id:'sdlr-gallery', n:'SDLR Design Gallery', d:'Every SDLR design in one place, sorted into print material, online assets and brand. Each piece opens on its final version', u:'designs.html?c=sdlr', k:'design', g:'brand', b:['sdlr'], i:'🎨', c:'#706040', ours:true, add:'2026-07-08' },
  { id:'sdlr-light-collection', n:'Light Collection', d:'Every SDLR print piece on the light side in one place: the remade door hanger, business card, fence banner and leave-behind kit (to flip through), the yard signs that set the look, and the new handouts and online pieces', u:'sdlr-light-collection.html', k:'design', g:'brand', th:'design-thumbs/sdlr-light-collection.jpg', b:['sdlr'], i:'\u{2600}\u{FE0F}', c:'#826D45', ours:true, add:'2026-12-05' },
  { id:'sdlr-brand-guide', n:'SDLR Brand Guide', d:'The handover guide for designers, editors and printers — logo, color, type, photography, voice, specs', u:'sdlr-brand-guide.html', k:'design', g:'brand', th:'design-thumbs/sdlr-brand-guide.jpg', b:['sdlr'], i:'📘', c:'#4E5D4A', ours:true, add:'2026-11-07' },
  { id:'sdlr-design-wall', n:'Design Wall', d:'Every SDLR design at its latest version side by side (cards, door hanger, postcards, signs, banner, car wrap) with a colour, type and wording check, to make sure they read as one brand', u:'sdlr-design-wall.html', k:'design', g:'brand', th:'design-thumbs/sdlr-design-wall.jpg', b:['sdlr'], i:'\u{1F9F1}', c:'#4E5D4A', ours:true, add:'2026-11-22' },

  /* ---------------- KSH ---------------- */
  { id:'ksh-assets', n:'Brand Assets', d:'Logo, team, projects, flipbook and templates', u:'ksh-assets.html', k:'app', b:['ksh'], i:'📁', c:'#12324f', ours:true, add:'2026-05-19' },
  { id:'ksh-ads', n:'Google Ads Dashboard', d:'KSH ad performance at a glance', u:'ksh-ads-dashboard.html', k:'app', b:['ksh'], i:'📊', c:'#163a5a', ours:true, add:'2026-05-19' },
  { id:'ksh-meeting', n:'Meeting Recorder', d:'Record, transcribe and summarize meetings', u:'ksh-meeting-assistant.html', k:'app', b:['ksh'], i:'🎙️', c:'#1a4266', ours:true, add:'2026-05-19' },
  { id:'ksh-network', n:'Designer Network', d:'Designers and architects directory', u:'ksh-networking-dashboard.html', k:'app', b:['ksh'], i:'📇', c:'#1e4a72', ours:true, add:'2026-05-19' },
  { id:'ksh-events', n:'Networking Events', d:'Where to meet designers and wealthy homeowners', u:'ksh-networking-events.html', k:'app', b:['ksh'], i:'🗓️', c:'#22527e', ours:true, add:'2026-05-19' },
  { id:'ksh-estimator', n:'Estimate Builder', d:'Turn numbers into a polished client proposal', u:'ksh-estimator.html', k:'app', b:['ksh'], i:'🧮', c:'#265a8a', ours:true, add:'2026-05-19' },
  { id:'ksh-flipbook', n:'Designer Flipbook', d:'The KSH flipbook, newest version opens first', u:'flipbook.html', k:'design', b:['ksh'], i:'📖', c:'#2a3f55', ours:true, add:'2026-05-19' },
  { id:'ksh-gallery', n:'KSH Design Gallery', d:'Flipbooks and visual deliverables', u:'designs.html?c=ksh', k:'design', b:['ksh'], i:'🎨', c:'#31475e', ours:true, add:'2026-05-19' },

  /* ---------------- SVM ---------------- */
  { id:'color-pipeline', n:'Color Pipeline', d:'One grade across every camera: what to set on the FX3, FX30, A7 IV, Pocket 3, GoPro and iPhone, how to normalise each one, and the LUT that goes on top', u:'color-pipeline.html', k:'app', b:['svm','sdlr'], i:'🎨', c:'#1d3340', ours:true, s:'live', p:'free', add:'2026-11-07' },
  { id:'team-cheat-sheet', n:'Team Cheat Sheet', d:'Who to ask Claude for what: every skill and agent, what to say to get it, the lookalikes, and what runs by itself', u:'team-cheat-sheet.html', k:'app', b:['svm','sdlr','personal'], i:'🧭', c:'#16171a', ours:true, s:'live', p:'free', add:'2026-12-04' },
  { id:'svm-websites', n:'Our Websites', d:'Every site we have built together', u:'websites.html', k:'app', b:['svm'], i:'🌐', c:'#06344a', ours:true, add:'2026-07-01' },
  { id:'svm-editor', n:'Website Editor', d:'Clients change the words on their own sites', u:'website-editor.html', k:'app', b:['svm'], i:'✏️', c:'#083d56', ours:true, add:'2026-07-01' },
  { id:'mediavault', n:'MediaVault', d:'Keeps the drives straight: what is on each disk, which projects are finished, and moves them to the archive with a SHA-256 check before anything is deleted. Finds work even on an unplugged drive', u:'', k:'app', b:['svm','sdlr','personal'], i:'🗄️', c:'#1e2a33', ours:true, s:'local', p:'free', add:'2026-11-06', note:'Mac app in /Applications, plus the mvault CLI. Source ~/Projects/mediavault' },
  { id:'video-studio', n:'Video Studio', d:'Claude as editor: vs analyze, rough cuts, captions, Resolve timelines. Runs on the Mac', u:'', k:'app', b:['svm','sdlr'], i:'🎞️', c:'#1b1b22', ours:true, s:'local', add:'2026-10-24', note:'Local tool in ~/Projects/video-studio' },

  /* ---------------- Standby Pro ---------------- */
  { id:'standby-site', n:'Standby Website', d:'Public site where photographers buy', u:'standby-site.html', k:'site', b:['standby'], i:'🌐', c:'#3a2f1a', ours:true, s:'preview', add:'2026-08-01' },
  { id:'standby-app', n:'Standby App', d:'Login, dashboard, check-ins, messaging', u:'standby-app.html', k:'app', b:['standby'], i:'📱', c:'#42361e', ours:true, add:'2026-08-01' },
  { id:'standby-demo', n:'Product Demo', d:'Standalone clickable walkthrough', u:'standby-prototype.html', k:'app', b:['standby'], i:'🎬', c:'#4a3c22', ours:true, add:'2026-08-01' },

  /* ---------------- Personal · our apps ---------------- */
  { id:'triton-pitching-lab', n:'Triton Pitching Lab', d:"Branden Jackel's (LHP) pitching dashboard: velo, recovery, arm care and strength from his comeback, with personal bests, stat-vs-stat insights, a daily entry form, a feelings journal an evidence-based lifting workload calculator, and a personalized throwing-workload model calibrated to his Driveline Pulse data", u:'triton-pitching-lab.html', k:'app', b:['personal'], i:'⚾', c:'#182B49', ours:true, s:'live', p:'free', add:'2026-11-09', note:'Source in 02 Clients/gio/tools/brandon-jackel-pitching. Entries save in the browser; export a backup to move devices' },
  { id:'lantern', n:'Lantern', d:'An emotional road map: questions, scenes and sounds', u:'lantern.html', k:'app', b:['personal'], i:'🏮', c:'#3a1f0e', ours:true, add:'2026-10-22' },
  { id:'lifeos', n:'Daily Life OS', d:'Energy, sleep, faith and reflection', u:'lifeos.html', k:'app', b:['personal'], i:'🧭', c:'#40230f', ours:true, add:'2026-06-10' },
  { id:'money-terminal', n:'Money Terminal', d:'Personal budget, spending and the move-out goal', u:'budget.html', k:'app', b:['personal'], i:'💰', c:'#1f3320', ours:true, add:'2026-06-04' },
  { id:'kitchen', n:"Gio's Kitchen", d:'What can I make? Live recipes and the cookbook', u:'kitchen.html', k:'app', b:['personal'], i:'🍳', c:'#4a2a12', ours:true, add:'2026-07-20' },
  { id:'keylight', n:'Keylight', d:'Flash simulator for interior architecture: place lights, fire, get scored', u:'keylight/', k:'app', b:['personal','svm'], i:'💡', c:'#3d3416', ours:true, add:'2026-08-27' },
  { id:'trip-map', n:'Trip Map', d:'Where to go, what it costs and when you can actually leave', u:'trip-map.html', k:'app', b:['personal'], i:'🗺️', c:'#16323d', ours:true, add:'2026-08-16' },
  { id:'snacks', n:'Snack Board', d:'Low calorie snacks by store and shelf life, plus a list', u:'snacks.html', k:'app', b:['personal'], i:'🥫', c:'#3d2a14', ours:true, add:'2026-10-24' },
  { id:'grid-down-manual', n:'Grid Down Field Manual', d:'Printable survival and self-reliance binder for Spring Valley / San Diego County: water, fire, first aid, sickness, food, growing, tools, knots, power, vehicles, navigation, household skills, recipes, local ERs and evacuation routes. Military-style steps with drawings, quick cards, practice plan', u:'grid-down-manual.pdf', k:'design', b:['personal'], i:'\u{1F9ED}', c:'#36421c', ours:true, s:'live', p:'free', add:'2026-11-14', note:'519 pages, 17 chapters + appendix. Print master (full-res) and source in 02 Clients/gio/grid-down-manual; rebuild with node build/build.mjs' },
  { id:'grid-down-pocket', n:'Grid Down Pocket Cards', d:'Half-size go-bag and glovebox booklet of the manual\'s emergency quick cards: first hour, bleeding, CPR, choking, childbirth, water, carbon monoxide, chemical/radiation shelter, generator, jump-start, find north', u:'grid-down-pocket-cards.pdf', k:'design', b:['personal'], i:'\u{1F4D2}', c:'#2a2a1e', ours:true, s:'live', p:'free', add:'2026-11-14', note:'Fold-and-staple print file in 02 Clients/gio/grid-down-manual/output' },
  { id:'vibe', n:'Strong & Gentle', d:'Vibe board: marble, olive trees, fire and storm', u:'vibe/', k:'design', b:['personal'], i:'🏛️', c:'#2c2a26', ours:true, add:'2026-10-24' },

  /* ---------------- Courses & learning ---------------- */
  { id:'part107', n:'Part 107 Study', d:'55 lessons, daily drills and mock exams for the FAA drone test', u:'part107/', k:'course', b:['personal','svm'], i:'🛩️', c:'#1d2c44', ours:true, add:'2026-08-16' },
  { id:'faa-dronezone', n:'FAA DroneZone', d:'Register drones and manage the Part 107 certificate', u:'https://faadronezone-access.faa.gov', k:'course', b:['svm'], dom:'faa.gov', c:'#ffffff', p:'free' },
  { id:'hormozi', n:'$100M Trilogy', d:'Offers, Leads, Money Models. The hormozi-strategist agent walks it', u:'https://www.acquisition.com/books', k:'course', b:['sdlr','svm'], dom:'acquisition.com', c:'#0a0a0a', p:null, note:'Physical books' },
  { id:'hormozi-trainings', n:'Hormozi Trainings', d:'Free Acquisition.com video trainings that go with the books', u:'https://www.acquisition.com/training', k:'course', b:['sdlr','svm'], dom:'acquisition.com', c:'#111111', p:'free', add:'2026-11-02' },
  { id:'mike-andes', n:"Mike Andes' School of Business", d:'Augusta Lawn Care founder on building a service business', u:'https://mikeandes.teachable.com/courses/enrolled', k:'course', b:['sdlr'], dom:'teachable.com', c:'#1d3b2a', p:null, add:'2026-11-02' },
  { id:'erin-stetzer', n:'Erin Stetzer Homes', d:'Remodeling business community and trainings', u:'https://erin-stetzer-homes.circle.so/feed', k:'course', b:['sdlr','ksh'], dom:'circle.so', c:'#2b2622', p:null, add:'2026-11-02' },
  { id:'modern-craftsman', n:'Modern Craftsman', d:'Construction business course', u:'https://modern-craftsman.teachable.com/l/dashboard', k:'course', b:['sdlr','ksh'], dom:'teachable.com', c:'#26302b', p:null, add:'2026-11-02' },
  { id:'jesse-lane', n:'Jesse Lane Course', d:'Contractor course dashboard', u:'https://jesselane.samcart.com/courses/dashboard', k:'course', b:['sdlr','ksh'], dom:'samcart.com', c:'#2c2a33', p:null, add:'2026-11-02' },
  { id:'architect-entrepreneur', n:'Architect + Entrepreneur', d:'Running a design and architecture business', u:'https://architect-entrepreneur.teachable.com/l/dashboard', k:'course', b:['ksh','sdlr'], dom:'teachable.com', c:'#23272e', p:null, add:'2026-11-02' },
  { id:'cinemarketer', n:'Cinemarketer Program', d:'Video marketing program: Skool classroom, Notion dashboard and Slack', u:'https://www.skool.com/cinemarketerio-7695/classroom', k:'course', b:['svm'], dom:'skool.com', c:'#2a1d3a', p:null, add:'2026-11-02', note:'Dashboard: cinemarketer.notion.site' },
  { id:'cmcc', n:'Cinemarketing Cheat Code', d:'CMCC membership area', u:'https://www.cinemarketingcheatcode.com/membership-area1', k:'course', b:['svm'], dom:'cinemarketingcheatcode.com', c:'#301a1a', p:null, add:'2026-11-02' },
  { id:'video-strategist', n:'Video Strategist Collective', d:'Club of Closers community for video strategists', u:'https://club-of-closers-video-strategist-masted.mn.co/feed', k:'course', b:['svm'], dom:'mn.co', c:'#1a2633', p:null, add:'2026-11-02' },
  { id:'full-time-filmmaker', n:'Full Time Filmmaker', d:'The online film school library', u:'https://www.fulltimefilmmaker.com/library', k:'course', b:['svm'], dom:'fulltimefilmmaker.com', c:'#1f1f1f', p:null, add:'2026-11-02' },
  { id:'audio-guy', n:"Filmmaker's Guide to Audio", d:'Audio Guy course: clean sound for video', u:'https://www.audioguy.co/products/the-filmmaker-s-guide-to-audio-2/categories/370799/posts/1277557', k:'course', b:['svm'], dom:'audioguy.co', c:'#1c2a2a', p:null, add:'2026-11-02' },
  { id:'content-creator', n:'Become a Content Creator', d:'Content creator course and apprenticeships', u:'https://www.contentcreator.com/library', k:'course', b:['svm'], dom:'contentcreator.com', c:'#2d2416', p:null, add:'2026-11-02' },
  { id:'micro-content', n:'Micro-Content Mastery', d:'Short-form content course', u:'https://wxkactzjruoypyhgmkd4.memberships.msgsndr.com/library-v2', k:'course', b:['svm'], i:'🎞️', c:'#2a2238', p:null, add:'2026-11-02' },
  { id:'billy-gene', n:'Billy Gene Is Marketing', d:'Ads and marketing education library', u:'https://billy-genes-gene-pool.mykajabi.com/library', k:'course', b:['svm'], dom:'billygeneismarketing.com', c:'#3a2a12', p:null, add:'2026-11-02' },
  { id:'mark-cloutier', n:'Mark Cloutier Course', d:'Course Conqueror membership library', u:'https://membership.courseconqueror.com/library-v2', k:'course', b:['svm'], i:'🎓', c:'#1f2b3a', p:null, add:'2026-11-02' },
  { id:'agency-accelerator', n:'Agency Accelerator', d:'Agency growth program', u:'https://app.agency-accelerator.io/', k:'course', b:['svm'], dom:'agency-accelerator.io', c:'#14263b', p:null, add:'2026-11-02' },
  { id:'digital-delegator', n:'Digital Delegator Academy', d:'Hiring and delegating to virtual assistants', u:'https://academy.thedigitaldelegator.com/courses/library-v2', k:'course', b:['svm','sdlr'], dom:'thedigitaldelegator.com', c:'#1d2f2a', p:null, add:'2026-11-02', note:'Skool classroom too' },
  { id:'smma-course', n:'Free SMMA Course', d:'Social media marketing agency course on Skool', u:'https://www.skool.com/free-smma-course/classroom/17310ecd?md=c318bc346fe64ff4b35ddef44cdc4270', k:'course', b:['svm'], dom:'skool.com', c:'#22262e', p:'free', add:'2026-11-02' },
  { id:'trdvsc', n:'TRDVSC (The Real Deal)', d:'The Real Deal course library on Teachable', u:'https://therealdeal.teachable.com/courses/', k:'course', b:['svm'], dom:'teachable.com', c:'#26262b', p:null, add:'2026-11-02' },
  { id:'drone-launch', n:'Drone Launch Academy', d:'Part 107 and drone business training', u:'https://courses.dronelaunchacademy.com/courses/enrolled/80274', k:'course', b:['svm','personal'], dom:'dronelaunchacademy.com', c:'#13263a', p:null, add:'2026-11-02' },
  { id:'exotic-car-hacks', n:'Exotic Car Hacks', d:'How to buy exotic cars smart', u:'https://www.exoticcarhacks.com/homev2/', k:'course', b:['personal'], dom:'exoticcarhacks.com', c:'#2a1515', p:null, add:'2026-11-02' },
  { id:'ghl-notion-board', n:'GHL Web Design Board', d:'Notion board of GoHighLevel web design resources', u:'https://sunny-sauce-74d.notion.site/GHL-Web-Design-Notion-Board-a921f6780ad942978e81e0935ced088a', k:'course', b:['svm'], dom:'notion.so', c:'#ffffff', p:'free', add:'2026-11-02' },
  { id:'skool', n:'Skool', d:'Account behind the Cinemarketer, Digital Delegator and SMMA communities', u:'https://www.skool.com', k:'tool', b:['svm'], dom:'skool.com', c:'#ffffff', p:null, note:'Charged $16 in March 2026' },

  /* ---------------- Websites we built ---------------- */
  { id:'site-sdlr', n:'SDLR Website', d:'sandiegolandscaperemodeling.com. The #1-for-pergolas machine', u:'https://sandiegolandscaperemodeling.com', k:'site', b:['sdlr'], dom:'sandiegolandscaperemodeling.com', c:'#24301b', ours:true, s:'live', add:'2026-06-01' },
  { id:'site-svm', n:'Shift Vision Media', d:'shiftvisionmedia.com. Work, results and videos', u:'https://shiftvisionmedia.com', k:'site', b:['svm'], dom:'shiftvisionmedia.com', c:'#04202d', ours:true, s:'live', add:'2026-09-01' },
  { id:'site-ksh', n:'KSH Website', d:'kshconstruction.com. Astro rebuild with an offline switch', u:'https://www.kshconstruction.com', k:'site', b:['ksh','svm'], dom:'kshconstruction.com', c:'#0f2a44', ours:true, s:'live', add:'2026-09-15' },
  { id:'site-reliable', n:'Reliable Builders', d:'reliablebuilders.net. Michael Salamon, remodeling and ADUs', u:'https://reliablebuilders.net', k:'site', b:['svm'], dom:'reliablebuilders.net', c:'#1d2633', ours:true, s:'live', add:'2026-09-20' },
  { id:'site-reliable-concept', n:'Reliable Builders: Luxury Concept', d:'Bright white homepage concept on the V&R Home Builders layout, RB blue + brass', u:'rb-concept/index.html', k:'site', b:['svm'], i:'📐', c:'#101a2c', ours:true, s:'preview', add:'2026-11-03' },
  { id:'site-k2', n:'K2 Plumbing', d:"k2plumbinginc.com. Kevin's Lakeside plumbing company", u:'https://k2plumbinginc.com', k:'site', b:['svm'], dom:'k2plumbinginc.com', c:'#13283f', ours:true, s:'live', add:'2026-08-01' },
  { id:'site-ss', n:'Signing Superheroes', d:'signingsuperheroes.com. Kristin Rhodes, mobile notary', u:'https://www.signingsuperheroes.com', k:'site', b:['svm'], dom:'signingsuperheroes.com', c:'#2a1840', ours:true, s:'live', add:'2026-08-01' },
  { id:'site-mthelix', n:'Mt. Helix Park', d:'Non-profit website rebuild preview', u:'https://mt-helix-park.shiftvisionphotos.workers.dev', k:'site', b:['svm'], i:'⛰️', c:'#24331f', ours:true, s:'preview', add:'2026-10-02' },
  { id:'site-jpsons', n:'JP & Sons Pest', d:'El Cajon pest control rebuild preview', u:'https://jp-sons-pest.shiftvisionphotos.workers.dev', k:'site', b:['svm'], i:'🐜', c:'#1f2d1a', ours:true, s:'preview', add:'2026-10-05' },
  { id:'site-sdhardscape', n:'SD Hardscape', d:'Pitch preview for Dario, masonry and stone', u:'https://sd-hardscape.shiftvisionphotos.workers.dev', k:'site', b:['svm'], i:'🧱', c:'#3a2c22', ours:true, s:'preview', add:'2026-10-07' },
  { id:'site-aly', n:'Aly Hance Marketing', d:'$7k creator site preview', u:'https://aly-hance.shiftvisionphotos.workers.dev', k:'site', b:['svm'], i:'📸', c:'#3d2233', ours:true, s:'preview', add:'2026-10-08' },
  { id:'site-davis', n:'Davis Roofing', d:'Premium Lakeside roofer site preview', u:'https://davis-roofing.shiftvisionphotos.workers.dev', k:'site', b:['svm'], i:'🏠', c:'#33231b', ours:true, s:'preview', add:'2026-10-08' },
  { id:'site-jb', n:'J&B Solutions', d:'Junk removal and dumpster rental preview', u:'https://jb-solutions.shiftvisionphotos.workers.dev', k:'site', b:['svm'], i:'🚛', c:'#1f2a36', ours:true, s:'preview', add:'2026-10-08' },
  { id:'site-bird', n:'Bird Tattoos', d:'El Cajon tattoo and piercing pitch', u:'https://bird-tattoos.shiftvisionphotos.workers.dev', k:'site', b:['svm'], i:'🪶', c:'#251a2e', ours:true, s:'preview', add:'2026-10-08' },
  { id:'site-airy', n:'Airy Cleaning Co.', d:'$10k Airbnb-turnover cleaning pitch', u:'https://airy-cleaning.shiftvisionphotos.workers.dev', k:'site', b:['svm'], i:'🫧', c:'#1a3038', ours:true, s:'preview', add:'2026-10-14' },
  { id:'site-inline', n:'In-Line Auto Repair', d:'El Cajon auto shop SEO rebuild preview', u:'https://inline-auto.shiftvisionphotos.workers.dev', k:'site', b:['svm'], i:'🔧', c:'#2a2a2e', ours:true, s:'preview', add:'2026-10-14' },
  { id:'site-encinitas-glass', n:'Encinitas Glass Co. (V1 bold)', d:'$10k Carlsbad glass company rebuild: click-the-glass hero, live shower designer, privacy lab, color studio, real reviews', u:'https://encinitas-glass.shiftvisionphotos.workers.dev', k:'site', b:['svm'], i:'🪟', c:'#0b1c25', ours:true, s:'preview', add:'2026-11-03' },
  { id:'site-encinitas-glass-v2', n:'Encinitas Glass Co. (V2 classic)', d:'Second option for EGC to compare: clean corporate version, white and navy, no interactive tools, same content and real reviews', u:'https://encinitas-glass-v2.shiftvisionphotos.workers.dev', k:'site', b:['svm'], i:'🪟', c:'#0f2b46', ours:true, s:'preview', add:'2026-11-05' },
  { id:'site-pa-siegle', n:'Siegle Law (PA)', d:'Harrisburg-area outreach batch 1: Hanover law firm concept, $500-1,500 offer', u:'https://siegle-law-preview.vercel.app', k:'site', b:['svm'], i:'⚖️', c:'#1d2a3a', ours:true, s:'preview', add:'2026-11-03' },
  { id:'site-pa-styleline', n:'Style-Line Kitchens (PA)', d:'Harrisburg-area outreach batch 1: Hanover custom cabinetry concept', u:'https://style-line-kitchens-preview.vercel.app', k:'site', b:['svm'], i:'🪵', c:'#3a2a20', ours:true, s:'preview', add:'2026-11-03' },
  { id:'site-pa-valley', n:'Valley Agency (PA)', d:'Harrisburg-area outreach batch 1: Chambersburg insurance agency concept', u:'https://valley-agency-preview.vercel.app', k:'site', b:['svm'], i:'🛡️', c:'#0f3d3e', ours:true, s:'preview', add:'2026-11-03' },
  { id:'site-pa-absolute', n:'Absolute Document Destruction (PA)', d:'Harrisburg-area outreach batch 1: Chambersburg shredding concept', u:'https://absolute-shredding-preview.vercel.app', k:'site', b:['svm'], i:'🗄️', c:'#16191d', ours:true, s:'preview', add:'2026-11-03' },
  { id:'site-pa-ricepho', n:'Rice & Pho (PA)', d:'Harrisburg-area outreach batch 1: Shippensburg Vietnamese restaurant concept', u:'https://rice-and-pho-preview.vercel.app', k:'site', b:['svm'], i:'🍜', c:'#3a1712', ours:true, s:'preview', add:'2026-11-03' },
  { id:'site-essential', n:'Essential Grooming', d:'Santee dog and cat grooming salon rebuild', u:'https://www.essentialgroomingsalon.com', k:'site', b:['svm'], i:'🐕', c:'#2e2a1c', ours:true, s:'building', add:'2026-10-28' },
  { id:'site-bni', n:'BNI East County Networkers', d:"Gio's BNI chapter site: 59 members, events calendar", u:'https://bni-ecn.shiftvisionphotos.workers.dev', k:'site', b:['svm','personal'], i:'🎟️', c:'#3a1518', ours:true, s:'preview', add:'2026-10-20' },
  { id:'site-mts', n:'Made to Serve', d:"Kids' career discovery festival, East County, Spring 2027", u:'https://made-to-serve.shiftvisionphotos.workers.dev', k:'site', b:['mts'], i:'🧰', c:'#3d1f18', ours:true, s:'preview', add:'2026-10-09' },
  { id:'bni-deck', n:'BNI Referral Deck', d:'The 7-minute education moment, 14 slides', u:'https://docs.google.com/presentation/d/1gMBj-ImWOj-RkjHfVKz8WdSzk-WL5468Nf2ItgcH8Rg/edit', k:'design', b:['personal','svm'], i:'🗣️', c:'#3b1d1d', ours:true, add:'2026-10-20' },
  { id:'hub', n:"Gio's Hub", d:'This dock. Every app, site, tool and dollar in one place', u:'https://github.com/gio483/gios-hub', k:'app', b:['personal'], i:'⚓', c:'#16181d', ours:true, s:'live', add:'2026-05-01' },

  /* ---------------- Tools & subscriptions ---------------- */
  { id:'claude', n:'Claude', d:'The whole AI exec team: agents, Claude Code, artifacts', u:'https://claude.ai', k:'tool', b:['sdlr','svm','ksh','personal'], dom:'claude.ai', c:'#f0e9e1', p:null },
  { id:'ghl', n:'GoHighLevel', d:'SDLR automations, pipeline, calendar and Social Planner', u:'https://app.gohighlevel.com', k:'tool', b:['sdlr'], dom:'gohighlevel.com', c:'#ffffff', p:null },
  { id:'gws-sdlr', n:'Google Workspace', d:"SDLR's email and workspace (shows as WORKSPACE_SAND)", u:'https://admin.google.com', k:'tool', b:['sdlr'], dom:'workspace.google.com', c:'#ffffff', p:[20.77,'mo'] },
  { id:'gdrive', n:'Google Drive', d:'The whole Claude AI workspace syncs here', u:'https://drive.google.com', k:'tool', b:['personal','svm'], dom:'drive.google.com', c:'#ffffff', p:null },
  { id:'gmail', n:'Gmail', d:'Inbox', u:'https://mail.google.com', k:'tool', b:['personal','svm'], dom:'mail.google.com', c:'#ffffff', p:'free' },
  { id:'gcal', n:'Google Calendar', d:'Every shoot, call and meeting', u:'https://calendar.google.com', k:'tool', b:['personal','svm','sdlr'], dom:'calendar.google.com', c:'#ffffff', p:'free' },
  { id:'vercel', n:'Vercel', d:'Hosts this hub and the SDLR Command Center', u:'https://vercel.com/dashboard', k:'tool', b:['svm','sdlr'], dom:'vercel.com', c:'#000000', p:null },
  { id:'cloudflare', n:'Cloudflare', d:'Hosts every client site and preview', u:'https://dash.cloudflare.com', k:'tool', b:['svm','sdlr'], dom:'cloudflare.com', c:'#ffffff', p:null },
  { id:'github', n:'GitHub', d:'Source for the hub and the client sites (gio483)', u:'https://github.com/gio483', k:'tool', b:['svm'], dom:'github.com', c:'#0d1117', p:null },
  { id:'magnific', n:'Magnific', d:'AI images, upscales, sound effects, voices and music', u:'https://www.magnific.com/app', k:'tool', b:['svm','sdlr','personal'], dom:'magnific.com', c:'#111111', p:null },
  { id:'freepik', n:'Freepik', d:'Nano Banana renders for SDLR concept images', u:'https://www.freepik.com/pikaso', k:'tool', b:['sdlr','svm'], dom:'freepik.com', c:'#1b62f8', p:null },
  { id:'elevenlabs', n:'ElevenLabs', d:'Transcription for the meeting recorder, AI voices', u:'https://elevenlabs.io', k:'tool', b:['ksh','svm'], dom:'elevenlabs.io', c:'#000000', p:null },
  { id:'adobe-cc', n:'Adobe Creative Cloud', d:'Premiere Pro, Lightroom, Media Encoder, Express', u:'https://creativecloud.adobe.com', k:'tool', b:['svm'], dom:'adobe.com', c:'#2b0a0a', p:null },
  { id:'resolve', n:'DaVinci Resolve Studio', d:'Color and finishing. Claude drives it through MCP', u:'https://www.blackmagicdesign.com/products/davinciresolve', k:'tool', b:['svm'], dom:'blackmagicdesign.com', c:'#151515', p:[295,'life'], note:'List price; one-time license' },
  { id:'macwhisper', n:'MacWhisper', d:'Talk-to-text on the Mac (Right Command)', u:'https://goodsnooze.gumroad.com/l/macwhisper', k:'tool', b:['personal','svm'], dom:'goodsnooze.com', c:'#ffffff', p:null },
  { id:'capcut', n:'CapCut', d:'Quick vertical edits and captions', u:'https://www.capcut.com', k:'tool', b:['svm','sdlr'], dom:'capcut.com', c:'#000000', p:null },
  { id:'canva', n:'Canva', d:'Quick graphics, flyers and social posts', u:'https://www.canva.com', k:'tool', b:['svm','ksh'], dom:'canva.com', c:'#7d2ae8', p:[15,'mo'], note:'Decision: move to the KSH card' },
  { id:'meta-ads', n:'Meta Ads Manager', d:'Facebook and Instagram ads for SDLR and clients', u:'https://adsmanager.facebook.com', k:'tool', b:['sdlr','svm'], dom:'facebook.com', c:'#0866ff', p:'usage' },
  { id:'google-ads', n:'Google Ads', d:'Search ads; Ads Editor installed on the Mac', u:'https://ads.google.com', k:'tool', b:['ksh','sdlr'], dom:'ads.google.com', c:'#ffffff', p:'usage' },
  { id:'sdlr-yard-sign-number', n:'Yard Sign Phone Line', d:'Tracking number (619) 613-2201, printed only on SDLR jobsite signage (yard signs and fence banners). Rings Mike and Gio like the main line, so every sign call can be counted on its own', u:'https://app.shiftvisionmedia.com/v2/location/CVZdDtC80vAZqJwSMWZc/settings/phone_system?tab=manage', k:'tool', b:['sdlr'], dom:'gohighlevel.com', c:'#ffffff', p:[1.15,'mo'], s:'live', add:'2026-11-25', note:'GHL LC Phone local number bought 2026-11-25, plus per-minute and text usage. Keep it off the website and Google listing' },
  { id:'sdlr-door-hanger-number', n:'Door Hanger Phone Line', d:'Tracking number (619) 613-2855, printed only on SDLR door hangers. Rings Mike and Gio like the main line, so every door hanger call can be counted on its own', u:'https://app.shiftvisionmedia.com/v2/location/CVZdDtC80vAZqJwSMWZc/settings/phone_system?tab=manage', k:'tool', b:['sdlr'], dom:'gohighlevel.com', c:'#ffffff', p:[1.15,'mo'], s:'live', add:'2026-11-26', note:'GHL LC Phone local number bought 2026-11-26, plus per-minute and text usage. Keep it off the website and Google listing' },
  { id:'sdlr-google-ads-spend', n:'Google Ads · SDLR spend', d:'SDLR North County search ads: Remodels (backyard + front yard) $30/day. Projects (pergolas, kitchens, patios) paused 2026-12-28. Leads land in GHL tagged google / cpc', u:'https://ads.google.com', k:'tool', b:['sdlr'], dom:'ads.google.com', c:'#ffffff', p:[912,'mo'], s:'live', add:'2026-11-12', note:'$40/day approved for 90 days from 2026-11-12. Spec: SDLR-Google-Ads-Search-Build-Sheet.md' },
  { id:'gsc', n:'Search Console', d:'SDLR indexing and rankings (authuser=1 account)', u:'https://search.google.com/search-console?authuser=1', k:'tool', b:['sdlr'], dom:'search.google.com', c:'#ffffff', p:'free' },
  { id:'ga4', n:'Google Analytics', d:'Site traffic for SDLR and clients', u:'https://analytics.google.com', k:'tool', b:['sdlr','svm'], dom:'analytics.google.com', c:'#ffffff', p:'free' },
  { id:'clarity', n:'Microsoft Clarity', d:'Heatmaps and session recordings', u:'https://clarity.microsoft.com', k:'tool', b:['sdlr','svm'], dom:'clarity.microsoft.com', c:'#ffffff', p:'free' },
  { id:'squarespace', n:'Squarespace Domains', d:'Domain renewal', u:'https://account.squarespace.com/domains', k:'tool', b:['svm'], dom:'squarespace.com', c:'#000000', p:[14,'yr'], note:'Charged $14 on 2026-04-10' },
  { id:'slack', n:'Slack', d:'Team chat', u:'https://app.slack.com', k:'tool', b:['svm'], dom:'slack.com', c:'#4a154b', p:null },
  { id:'zoom', n:'Zoom', d:'Client calls', u:'https://zoom.us', k:'tool', b:['svm'], dom:'zoom.us', c:'#0b5cff', p:null },
  { id:'splashtop', n:'Splashtop Business', d:'Remote into the 24/7 desktop', u:'https://my.splashtop.com', k:'tool', b:['personal','svm'], dom:'splashtop.com', c:'#ffffff', p:null },
  { id:'milanote', n:'Milanote', d:'Mood boards and visual planning', u:'https://app.milanote.com', k:'tool', b:['svm'], dom:'milanote.com', c:'#ffffff', p:null },
  { id:'evernote', n:'Evernote', d:'Notes archive', u:'https://www.evernote.com', k:'tool', b:['personal'], dom:'evernote.com', c:'#00a82d', p:null },
  { id:'cascable', n:'Cascable', d:'Wireless camera control from the Mac', u:'https://cascable.se', k:'tool', b:['svm'], dom:'cascable.se', c:'#ffffff', p:null },
  { id:'fusion', n:'Autodesk Fusion', d:'3D CAD for parts and prints', u:'https://www.autodesk.com/products/fusion-360', k:'tool', b:['personal'], dom:'autodesk.com', c:'#ffffff', p:null },
  { id:'bambu', n:'Bambu Studio', d:'Slicer for the 3D printer', u:'https://bambulab.com/en/download/studio', k:'tool', b:['personal'], dom:'bambulab.com', c:'#ffffff', p:'free' },
  { id:'rocket-money', n:'Rocket Money', d:'Every account and bill in one view; feeds Money Terminal', u:'https://app.rocketmoney.com', k:'tool', b:['personal'], dom:'rocketmoney.com', c:'#e8e8ea', p:[7,'mo'] },
  { id:'spotify', n:'Spotify', d:'Music', u:'https://open.spotify.com', k:'tool', b:['personal'], dom:'spotify.com', c:'#121212', p:null },
  { id:'netflix', n:'Netflix', d:'Shows', u:'https://www.netflix.com', k:'tool', b:['personal'], dom:'netflix.com', c:'#000000', p:[19.99,'mo'] },
  { id:'tesla', n:'Tesla Premium Connectivity', d:'Car data, maps and streaming', u:'https://www.tesla.com/teslaaccount', k:'tool', b:['personal'], dom:'tesla.com', c:'#171a20', p:[16,'mo'] },
  { id:'chrome', n:'Google Chrome', d:'Where Claude in Chrome runs', u:'https://www.google.com/chrome', k:'tool', b:['personal'], dom:'google.com', c:'#ffffff', p:'free' },
  { id:'vlc', n:'VLC', d:'Plays anything', u:'https://www.videolan.org', k:'tool', b:['svm'], dom:'videolan.org', c:'#ffffff', p:'free' },
  { id:'rode', n:'RØDE Central', d:'Mic firmware for the VideoMic NTG', u:'https://rode.com/en/apps/rode-central', k:'tool', b:['svm'], dom:'rode.com', c:'#000000', p:'free' },
  { id:'logi', n:'Logi Options+', d:'Mouse shortcuts. Keep it on at login', u:'https://www.logitech.com/software/logi-options-plus.html', k:'tool', b:['personal'], dom:'logitech.com', c:'#ffffff', p:'free' },
  /* ---------------- From the gio@shiftvisionmedia.com Chrome profile (bookmarks + most visited), 2026-11-02 ---------------- */
  { id:'svm-highlevel', n:'SVM HighLevel', d:'app.shiftvisionmedia.com: the agency CRM, white-labeled GoHighLevel. Most-visited app after Magnific', u:'https://app.shiftvisionmedia.com', k:'tool', b:['svm','sdlr'], dom:'gohighlevel.com', c:'#06344a', p:'incl', note:'Part of the GoHighLevel plan', add:'2026-11-02' },
  { id:'vidlead', n:'VIDLEAD', d:'Social planner (another white-labeled GoHighLevel)', u:'https://studio.vidlead.com/v2/location/cTn4ILTSaCzgqhAhEh47/marketing/social-planner/', k:'tool', b:['svm'], i:'📆', c:'#1d2a3a', p:null, add:'2026-11-02' },
  { id:'stripe', n:'Stripe', d:'Payments and payouts', u:'https://dashboard.stripe.com', k:'tool', b:['svm','sdlr'], dom:'stripe.com', c:'#635bff', p:'usage', add:'2026-11-02' },
  { id:'quickbooks', n:'QuickBooks Online', d:'Books and invoices', u:'https://qbo.intuit.com', k:'tool', b:['svm'], dom:'quickbooks.intuit.com', c:'#2ca01c', p:null, add:'2026-11-02' },
  { id:'smartvault', n:'SmartVault', d:'Document portal with the accountant (Halbert James)', u:'https://halbertjames.smartvault.com/secure/SignIn.aspx', k:'tool', b:['svm','personal'], dom:'smartvault.com', c:'#ffffff', p:'free', add:'2026-11-02' },
  { id:'legalzoom', n:'LegalZoom', d:'Shift Vision Media (CA) business filings', u:'https://www.legalzoom.com/my/account/d9c81186-5593-4c32-a776-1d75afefb512', k:'tool', b:['svm'], dom:'legalzoom.com', c:'#ffffff', p:null, add:'2026-11-02' },
  { id:'notion', n:'Notion', d:'Shift Vision task list and boards', u:'https://www.notion.so/SHIFT-VISION-TASK-LIST-1357fdbd0d1a804c81e7fafaa114c7af', k:'tool', b:['svm'], dom:'notion.so', c:'#ffffff', p:null, add:'2026-11-02' },
  { id:'fb-leads', n:'Facebook Leads List', d:'Daily check-in: new instant-form leads', u:'https://business.facebook.com/latest/instant_forms/forms/', k:'tool', b:['sdlr','svm'], dom:'business.facebook.com', c:'#0866ff', p:'free', add:'2026-11-02' },
  { id:'instagram', n:'Instagram', d:'SDLR and SVM accounts', u:'https://www.instagram.com', k:'tool', b:['sdlr','svm'], dom:'instagram.com', c:'#2b1530', p:'free', add:'2026-11-02' },
  { id:'linkedin', n:'LinkedIn', d:'Profile and posts', u:'https://www.linkedin.com', k:'tool', b:['svm','sdlr'], dom:'linkedin.com', c:'#0a66c2', p:'free', add:'2026-11-02' },
  { id:'youtube', n:'YouTube', d:'Research, tutorials and references', u:'https://www.youtube.com', k:'tool', b:['svm','personal'], dom:'youtube.com', c:'#ffffff', p:'free', add:'2026-11-02' },
  { id:'yt-music', n:'YouTube Music', d:'Music (installed as a Chrome app)', u:'https://music.youtube.com', k:'tool', b:['personal'], dom:'music.youtube.com', c:'#000000', p:null, add:'2026-11-02' },
  { id:'gdocs', n:'Google Docs', d:'Docs, Sheets and Slides', u:'https://docs.google.com', k:'tool', b:['svm','sdlr','personal'], dom:'docs.google.com', c:'#ffffff', p:'free', add:'2026-11-02' },
  { id:'bni-connect', n:'BNI Connect', d:'Chapter roster, referrals and 1-to-1s', u:'https://www.bniconnectglobal.com', k:'tool', b:['svm','sdlr','personal'], dom:'bniconnectglobal.com', c:'#cf2030', p:null, note:'Membership dues', add:'2026-11-02' },
  { id:'chatgpt', n:'ChatGPT', d:'Second-opinion AI next to Claude', u:'https://chatgpt.com', k:'tool', b:['svm','personal'], dom:'chatgpt.com', c:'#ffffff', p:null, add:'2026-11-02' },
  { id:'gemini', n:'Google Gemini', d:'Google AI', u:'https://gemini.google.com/app', k:'tool', b:['svm'], dom:'gemini.google.com', c:'#ffffff', p:null, add:'2026-11-02' },
  { id:'claude-console', n:'Claude Console', d:'API keys and usage for the apps that call Claude', u:'https://platform.claude.com', k:'tool', b:['svm','ksh'], dom:'claude.com', c:'#f0e9e1', p:'usage', add:'2026-11-02' },
  { id:'sora', n:'Sora', d:'OpenAI video generation', u:'https://sora.chatgpt.com/profile', k:'tool', b:['svm'], dom:'sora.chatgpt.com', c:'#000000', p:'incl', note:'Comes with ChatGPT', add:'2026-11-02' },
  { id:'flow', n:'Google Flow', d:'Veo video generation from Google Labs', u:'https://labs.google/fx/tools/flow', k:'tool', b:['svm'], dom:'labs.google', c:'#1a1a2e', p:null, add:'2026-11-02' },
  { id:'envato', n:'Envato Elements', d:'Unlimited stock video, music, templates', u:'https://elements.envato.com', k:'tool', b:['svm'], dom:'envato.com', c:'#1a1a1a', p:null, add:'2026-11-02' },
  { id:'otter', n:'Otter.ai', d:'Call recording and transcripts', u:'https://otter.ai', k:'tool', b:['svm'], dom:'otter.ai', c:'#ffffff', p:null, add:'2026-11-02' },
  { id:'answerthepublic', n:'AnswerThePublic', d:'What people search for, for SEO and content ideas', u:'https://answerthepublic.com/iyhbzq/member/searches', k:'tool', b:['svm','sdlr'], dom:'answerthepublic.com', c:'#ffffff', p:null, add:'2026-11-02' },
  { id:'same-energy', n:'Same Energy', d:'Visual search engine for mood boards', u:'https://same.energy', k:'tool', b:['svm'], dom:'same.energy', c:'#ffffff', p:'free', add:'2026-11-02' },
  { id:'pixlmob', n:'Pixlmob', d:'Real estate photo editing service', u:'https://app.pixlmob.com/dashboard/projects', k:'tool', b:['svm'], dom:'pixlmob.com', c:'#ffffff', p:'usage', add:'2026-11-02' },
  { id:'groove', n:'Groove', d:'Groove.cm marketing suite', u:'https://app.groove.cm', k:'tool', b:['svm'], dom:'groove.cm', c:'#ffffff', p:null, add:'2026-11-02' },
  { id:'supabase', n:'Supabase', d:'Database behind the SDLR Command Center', u:'https://supabase.com/dashboard', k:'tool', b:['sdlr'], dom:'supabase.com', c:'#1c1c1c', p:null, add:'2026-11-02' },
  { id:'zapier', n:'Zapier', d:'Automations between apps', u:'https://zapier.com/app/zaps', k:'tool', b:['svm','sdlr'], dom:'zapier.com', c:'#ff4f00', p:null, add:'2026-11-02' },
  { id:'formspree', n:'Formspree', d:'Contact forms on the client sites', u:'https://formspree.io/forms', k:'tool', b:['svm'], dom:'formspree.io', c:'#ffffff', p:null, add:'2026-11-02' },
  { id:'featurable', n:'Featurable', d:'Google review widgets on the sites', u:'https://app.featurable.com', k:'tool', b:['svm','sdlr'], dom:'featurable.com', c:'#ffffff', p:null, add:'2026-11-02' },
  { id:'gcloud', n:'Google Cloud Console', d:'APIs and keys (Maps, Drive connections)', u:'https://console.cloud.google.com', k:'tool', b:['svm','sdlr'], dom:'cloud.google.com', c:'#ffffff', p:'usage', add:'2026-11-02' },
  { id:'pagespeed', n:'PageSpeed Insights', d:'Speed score for any site', u:'https://pagespeed.web.dev', k:'tool', b:['svm','sdlr'], dom:'web.dev', c:'#ffffff', p:'free', add:'2026-11-02' },
  { id:'adobe-fonts', n:'Adobe Fonts', d:'Fonts for brand work', u:'https://fonts.adobe.com', k:'tool', b:['svm'], dom:'fonts.adobe.com', c:'#2b0a0a', p:'incl', note:'Comes with Creative Cloud', add:'2026-11-02' },
  { id:'gotprint', n:'GotPrint', d:'Print runs: cards, flyers, door hangers', u:'https://www.gotprint.com', k:'tool', b:['sdlr','svm'], dom:'gotprint.com', c:'#ffffff', p:'usage', add:'2026-11-02' },
  { id:'signs-com', n:'Signs.com', d:'Yard signs and banners', u:'https://www.signs.com', k:'tool', b:['sdlr'], dom:'signs.com', c:'#ffffff', p:'usage', add:'2026-11-02' },
  { id:'tinkercad', n:'Tinkercad', d:'Simple 3D design for prints', u:'https://www.tinkercad.com/dashboard', k:'tool', b:['personal'], dom:'tinkercad.com', c:'#ffffff', p:'free', add:'2026-11-02' },
  { id:'makerworld', n:'MakerWorld', d:"Gio's 3D print collections", u:'https://makerworld.com/en/@GioAzzarello/collections', k:'tool', b:['personal'], dom:'makerworld.com', c:'#ffffff', p:'free', add:'2026-11-02' },
  { id:'printables', n:'Printables', d:'Free 3D print models', u:'https://www.printables.com/model', k:'tool', b:['personal'], dom:'printables.com', c:'#ffffff', p:'free', add:'2026-11-02' },
  { id:'thingiverse', n:'Thingiverse', d:'More free 3D print models', u:'https://www.thingiverse.com', k:'tool', b:['personal'], dom:'thingiverse.com', c:'#ffffff', p:'free', add:'2026-11-02' },
  /* ---------------- Quick utilities: downloaders, converters, generators (2026-11-09) ---------------- */
  { id:'snapyt', n:'SnapYT', d:'YouTube video downloader. Paste a link, save the video', u:'https://www.snapyt.app/', k:'util', b:['svm','sdlr','personal'], i:'▶️', c:'#c4302b', p:'free', add:'2026-11-09' },
  { id:'ssyoutube', n:'SSYouTube', d:'YouTube video downloader (backup)', u:'https://ssyoutube.com/', k:'util', b:['svm','personal'], i:'⬇️', c:'#a32622', p:'free', add:'2026-11-09' },
  { id:'ytmp3', n:'YTMP3', d:'YouTube to MP3 downloader: grab just the audio', u:'https://ytmp3.cc/', k:'util', b:['svm','personal'], i:'🎵', c:'#7a1f1c', p:'free', add:'2026-11-09' },
  { id:'yt1z', n:'YT1z', d:'YouTube video downloader (third option)', u:'https://yt1z.net/', k:'util', b:['svm','personal'], i:'📼', c:'#5e1a18', p:'free', add:'2026-11-09' },
  { id:'snapsave', n:'SnapSave', d:'Facebook video downloader, HD, no watermark. Also does Instagram', u:'https://snapsave.app/', k:'util', b:['svm','sdlr','personal'], i:'📘', c:'#1b4fbf', p:'free', add:'2026-11-09' },
  { id:'fdown', n:'FDown', d:'Facebook video downloader (backup)', u:'https://fdown.net/', k:'util', b:['svm','personal'], i:'⬇️', c:'#163f99', p:'free', add:'2026-11-09' },
  { id:'saveclip', n:'SaveClip', d:'Instagram downloader: reels, videos, photos, stories', u:'https://saveclip.app/en8', k:'util', b:['svm','sdlr','personal'], i:'📸', c:'#b3266f', p:'free', add:'2026-11-09' },
  { id:'snapinst', n:'SnapInsta', d:'Instagram downloader (backup)', u:'https://snapinst.app/', k:'util', b:['svm','ksh'], i:'📲', c:'#8a1f6a', p:'free', add:'2026-11-09' },
  { id:'tiiny', n:'Tiiny Host', d:'Drop an HTML file, get a live link', u:'https://tiiny.host/host-html-file/', k:'util', b:['svm'], dom:'tiiny.host', c:'#ffffff', p:'free', add:'2026-11-09' },
  { id:'qr-generator', n:'QR Code Generator', d:'Make and manage QR codes for signs, cards and flyers', u:'https://app.qr-code-generator.com/manage', k:'util', b:['svm','sdlr','ksh'], dom:'qr-code-generator.com', c:'#ffffff', p:null, add:'2026-11-09' },
  { id:'coolors', n:'Coolors', d:'Color palette generator', u:'https://coolors.co/', k:'util', b:['svm'], dom:'coolors.co', c:'#ffffff', p:'free', add:'2026-11-09' },
  { id:'1001fonts', n:'1001 Fonts', d:'Free fonts to download', u:'https://www.1001fonts.com/', k:'util', b:['svm'], dom:'1001fonts.com', c:'#ffffff', p:'free', add:'2026-11-09' },
  { id:'suno', n:'Suno', d:'AI music: make a song or a bed for a video', u:'https://suno.com/create', k:'tool', b:['svm','personal'], dom:'suno.com', c:'#000000', p:null, add:'2026-11-09' },

  /* ---------------- KSH profiles & pieces (from the media@kshconstruction.com Chrome profile) ---------------- */
  { id:'ksh-houzz', n:'KSH on Houzz', d:'KSH Construction pro profile', u:'https://www.houzz.com/pro/kshconstruction', k:'tool', b:['ksh'], dom:'houzz.com', c:'#4dbc15', p:'free', add:'2026-11-09' },
  { id:'ksh-pinterest', n:'KSH on Pinterest', d:'KSH Construction board', u:'https://www.pinterest.com/KSHConstructionsd/ksh-construction/', k:'tool', b:['ksh'], dom:'pinterest.com', c:'#e60023', p:'free', add:'2026-11-09' },
  { id:'ksh-instagram', n:'KSH on Instagram', d:'@kshconstruction', u:'https://www.instagram.com/kshconstruction/', k:'tool', b:['ksh'], dom:'instagram.com', c:'#2b1530', p:'free', add:'2026-11-09' },
  { id:'ksh-welcome-packet', n:'KSH Welcome Packet', d:'Client welcome packet flipbook on Flipsnack', u:'https://www.flipsnack.com/EF6D6977C6F/ksh-welcome-packet.html', k:'design', b:['ksh'], dom:'flipsnack.com', c:'#ffffff', ours:true, add:'2026-11-09' },

  /* ---------------- Personal finance logins ---------------- */
  { id:'ally', n:'Ally', d:'Tesla loan and Ally account dashboard', u:'https://secure.ally.com/dashboard', k:'tool', b:['personal'], dom:'ally.com', c:'#650360', p:'free', note:'Login only; the loan payment is not counted as a subscription', add:'2026-11-09' },
];
