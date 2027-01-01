/* ==========================================================================
   HAN WONG INTERNATIONAL · WEBSITE CONTENT
   --------------------------------------------------------------------------
   Words, photos and people live here. Everything that changes during a
   championship (dates, files, results, videos, news and the switch) lives in
   the Google Sheet. README.md explains both.

   HOW TO EDIT SAFELY
   • Only change the text inside the quotes "like this". Keep the quotes.
   • Every item in a list ends with a comma.
   • To add something, copy an existing item (from { to },), paste it
     underneath and change the text.
   • If your text needs quote marks, use “curly quotes” or ‘single’ ones.
   • Country codes are two letters: in = India, us = United States,
     gb = United Kingdom, au = Australia. Full list: https://flagicons.lipis.dev
   • After saving, open  check.html  on your website. It shows a green tick
     when everything is fine, or tells you exactly what to fix.
   ========================================================================== */

window.HWI = {

  /* ------------------------------------------------------------------------
     1. LINKS · every button on every page uses these
     ------------------------------------------------------------------------ */
  links: {
    partnership:   "https://wa.me/916294278034?text=Hi%2C%20I%20run%20a%20dojang%20and%20would%20like%20to%20know%20about%20the%20Dojang%20Partnership%20Programme.%20I%20came%20from%20the%20website.",   // dojangs and coaches (WhatsApp +91 62942 78034)
    dojangPhone:   "+91 62942 78034",   // the number for DOJANGS AND COACHES, Master Pratim
    whatsappGroup: "https://wa.me/916294278034?text=Hi%20Master%20Pratim%2C%20can%20you%20please%20add%20me%20to%20the%20WhatsApp%20group%3F%20I%20came%20from%20the%20website.",  // opens a chat with this message
    whatsappChat:  "https://wa.me/916294278034",
    phone:         "+91 62942 78034",   // the number for ATHLETES AND FAMILIES, Master Pratim as well
    email:         "director@hanwonginternational.org",
    facebook:      "https://www.facebook.com/profile.php?id=100063790375715",
    facebookPhotos:"https://www.facebook.com/profile.php?id=100063790375715&sk=photos",
    instagram:     "https://www.instagram.com/hanwongintl/",
    youtube:       "https://www.youtube.com/@hanwongintl",
  },


  /* ------------------------------------------------------------------------
     2. THE CHAMPIONSHIPS
        The Google Sheet is in charge of the dates, files, form links and the
        switch. If the sheet says something different from this file, the
        website shows what the sheet says.
        This block holds the sentence about each championship, and a copy of
        the dates in case the sheet cannot be reached.
        The id must be the same as the id in the championships tab.
        athlete is the person on the poster. The photo needs a clear
        background. look is the colour behind them: orange, yellow or ink.
        Leave the whole athlete line out and the poster is shown instead.
     ------------------------------------------------------------------------ */
  current: "so7",      // used only if the sheet does not say which championship is next

  championships: [
    {
      id:           "so7",
      name:         "7th Scotland International Open",
      fullName:     "7th Scotland International Open 2027",
      shortName:    "Scotland Open",
      entriesOpen:  "2027-01-01",   // year, month, day
      lastDay:      "2027-05-02",   // the last day to enter
      results:      "2027-05-09",   // the day results are announced
      summary:      "Our first championship of 2027, open to all belts. Film at your dojang, and compete against athletes from around the world. Every entry helps fund education for underprivileged children in Northeast India.",
      athlete:      { photo: "assets/img/athlete-scotland.webp", name: "Eleanor Thompson", country: "us", alt: "A Taekwondo athlete in a high side kick", look: "orange", width: 1100, height: 1182 },
    },
    {
      id:           "wwo7",
      name:         "7th Han Wong Worldwide Open",
      fullName:     "7th Han Wong Worldwide Open 2027",
      shortName:    "Worldwide Open",
      entriesOpen:  "2027-06-20",   // year, month, day
      lastDay:      "2027-08-01",   // the last day to enter
      results:      "2027-08-08",   // the day results are announced
      summary:      "Our second championship of 2027, open to all belts. Film at your dojang, and compete against athletes from around the world. Every entry helps fund education for underprivileged children in Northeast India.",
      athlete:      { photo: "assets/img/athlete-worldwide.webp", name: "Nicolas Buchot", country: "us", alt: "A Taekwondo athlete in a side kick", look: "yellow", width: 1100, height: 1071 },
    },
    {
      id:           "eo5",
      name:         "5th Edinburgh Open Online",
      fullName:     "5th Edinburgh Open Online 2027",
      shortName:    "Edinburgh Open",
      entriesOpen:  "2027-10-03",   // year, month, day
      lastDay:      "2027-11-14",   // the last day to enter
      results:      "2027-11-21",   // the day results are announced
      summary:      "Our final championship of 2027, from our home city and open to all belts. Film at your dojang, and compete against athletes from around the world. Every entry helps fund education for underprivileged children in Northeast India.",
      athlete:      { photo: "assets/img/athlete-edinburgh.webp", name: "Vitalis Zahwe", country: "au", alt: "A Taekwondo athlete in a front kick", look: "ink", width: 902, height: 1200 },
    },
  ],

  // How long the Google Form takes for one athlete and one event. Shown on the home page and the entry page.
  entryTime: "about 5 minutes",

  // Extra lines in the event section, under the three dates
  eventFacts: [
    ["Categories", "8 categories, all belts"],
    ["Judged by",  "WT certified referees"],
  ],


  /* ------------------------------------------------------------------------
     3. THE NUMBERS under the top section (they count up on screen)
     ------------------------------------------------------------------------ */
  stats: [
    { number: 6,    after: "",  label: "Years running, without a break, since spring 2020" },
    { number: 50,   after: "+", label: "Countries have competed with us" },
    { number: 2000, after: "+", label: "Athletes and coaches taken part" },
    { number: 1000, after: "+", label: "Families helped" },
    { text: "Every entry", label: "helps fund education for underprivileged children in Northeast India" },   // text = words in place of a number
  ],


  /* ------------------------------------------------------------------------
     4. COUNTRIES · the moving flag strip. Two-letter codes, with spaces.
     ------------------------------------------------------------------------ */
  flags: "in id my ph kr eg it us au ae hr ng br mx kz gb et vn sn jp ca sg za ar co cl pe tr sa qa pk bd lk np th mm kh ke gh de fr es pt nl se ie ma tn dz il by ky mu no",


  /* ------------------------------------------------------------------------
     5. CATEGORIES  (the calendar above them fills itself from section 2)
     ------------------------------------------------------------------------ */
  categories: ["Individual Poomsae", "Freestyle Poomsae", "Pair Poomsae", "Family Poomsae", "Para Poomsae", "Beach Poomsae", "Kyukpa Team", "Speed Kicking"],


  /* ------------------------------------------------------------------------
     6. RESULTS
        Team awards, medal totals and results files come from the Google Sheet.
     ------------------------------------------------------------------------ */
  // Shown above the standings. The first is for totals only, the second for gold, silver and bronze.
  standingsNote: "Every individual medal counts, including each athlete in pair and team events.",
  standingsNoteGold: "Ranked by gold, then silver, then bronze. Each pair or team counts as one medal. Where we have no dojang name, we show the country.",

  // Team photos from the last championship (shown on the Partnership page)
  winningTeams: [
    { photo: "assets/img/i1.jpg", name: "Tirak Taekwondo",                 country: "th" },
    { photo: "assets/img/i2.jpg", name: "A.S.D. Taekwondo Pennetta Rosa",  country: "it" },
    { photo: "assets/img/i3.jpg", name: "Central Iowa Taekwondo Poomsae",  country: "us" },
    { photo: "assets/img/i4.jpg", name: "Kalgoorlie Martial Arts",         country: "au" },
    { photo: "assets/img/i5.jpg", name: "CMK Bangladesh",                  country: "bd" },
    { photo: "assets/img/i6.jpg", name: "CMK Qatar",                       country: "qa" },
  ],


  /* ------------------------------------------------------------------------
     7. VIDEOS come from the broadcasts tab of the Google Sheet.
     ------------------------------------------------------------------------ */


  /* ------------------------------------------------------------------------
     8. TESTIMONIALS · what masters and athletes say
     ------------------------------------------------------------------------ */
  testimonials: [
    { quote: "It was a great experience and what a noble cause. In today’s lifestyle where egocentrism and selfishness are the rule, the work of charity is priceless.",
      name: "Teresa Semmunegus", role: "Competitor", country: "us", photo: "assets/img/14.jpg" },
    { quote: "These competitions are incredible events. The funds raised provide food for those less fortunate. Competitors gain international experience without traveling overseas.",
      name: "GM Russ Wood", role: "9th Dan Grand Master", country: "au", photo: "assets/img/7.jpg" },
    { quote: "An excellent opportunity to measure yourselves against international competition and contribute to charitable causes.",
      name: "GM Jim Harp", role: "Senior Grand Master", country: "us", photo: "assets/img/5.jpg" },
    { quote: "After many online competitions over two years, HWI has proven to be the best and easiest we have dealt with.",
      name: "GM Russ Wood", role: "9th Dan Grand Master", country: "au", photo: "assets/img/7.jpg" },
  ],


  /* ------------------------------------------------------------------------
     9. CHARITY PHOTOS · the first five appear on the home page
     ------------------------------------------------------------------------ */
  charity: {
    morePhotos: "",   // e.g. "200+" makes the button say “View 200+ more photos”. Empty = “View more photos”
    photos: [
      { src: "assets/img/c1.jpg", caption: "Food distribution", alt: "Families with food parcels at a distribution day" },
      { src: "assets/img/c7.jpg", caption: "",                  alt: "A young man smiles over a plate of food" },
      { src: "assets/img/c4.jpg", caption: "",                  alt: "Food parcels packed and ready to hand out" },
      { src: "assets/img/c9.jpg", caption: "",                  alt: "Charity distribution in progress" },
      { src: "assets/img/c5.jpg", caption: "",                  alt: "Volunteers delivering essentials" },
    ],
  },


  /* ------------------------------------------------------------------------
     10. BRAND AMBASSADORS  (featured: true = also shown on the home page)
     ------------------------------------------------------------------------ */
  ambassadors: [
    { name: "GM Russ Wood",             country: "au", role: "9th Dan",                         photo: "assets/img/7.jpg",  featured: true, line: "At 84, with more than 510 medals, still competing and still teaching." },
    { name: "GM Jim Harp",              country: "us", role: "Senior Grand Master",             photo: "assets/img/5.jpg",  featured: true, line: "US Nationals and US Open gold medallist with 45+ years on the mat." },
    { name: "GM Cosimo Spinelli",       country: "it", role: "9th Dan",                         photo: "assets/img/3.jpg",  featured: true, line: "51 years on the mat and 100 podium finishes. One of our strongest supporters in Europe." },
    { name: "GM Mohamed Riad",          country: "eg", role: "International Poomsae Referee",   photo: "assets/img/15.jpg", featured: true, line: "One of Africa’s most respected Taekwondo figures, with us since the very first edition." },
    { name: "GM Erica Linthorst",       country: "us", role: "Senior Grand Master · Poomsae",   photo: "assets/img/a3.jpg", line: "Champions international competition that any athlete can reach, wherever they live." },
    { name: "GM Julie Tregeagle",       country: "us", role: "Senior Coach",                    photo: "assets/img/6.jpg",  line: "Poomsae World Champion who drives outreach and education in underserved communities." },
    { name: "GM Sabree Salleh",         country: "my", role: "9th Dan",                         photo: "assets/img/a2.jpg", line: "A pillar of Malaysian Taekwondo and a bridge between Asia and Europe." },
    { name: "GM Na Zih",                country: "ae", role: "Senior Grand Master",             photo: "assets/img/a4.jpg", line: "The leading Taekwondo authority across the Middle East, growing HWI across the Gulf." },
    { name: "GM Svetlana Kana Gvozdić", country: "hr", role: "Senior Judge",                    photo: "assets/img/a1.jpg", line: "One of Europe’s most respected international judges." },
  ],


  /* ------------------------------------------------------------------------
     11. HALL OF FAME and ACHIEVERS AWARD  (Hall of Fame page)
     ------------------------------------------------------------------------ */
  hallOfFame: [
    { name: "Grand Master Cosimo Spinelli",     country: "it", meta: "9th Dan · 51 years", photo: "assets/img/3.jpg",
      bio: "Based in Brindisi, GM Spinelli has 100 podium finishes, including 75 golds and two World Master Championship silvers, plus 45 international online wins. As a coach he guided a deaf athlete to a World Poomsae title." },
    { name: "Grand Master Russell Wood",        country: "au", meta: "9th Dan Kukkiwon · 50+ years", photo: "assets/img/7.jpg",
      bio: "From Melbourne’s Koryo Dragons, with more than 510 medals. At 84, and despite the loss of two children, he still teaches, mentors and prepares for world championships. His motto is never finish." },
    { name: "Grand Master Jim Harp",            country: "us", meta: "45+ years", photo: "assets/img/5.jpg",
      bio: "Trained under GM Yong Chin Pak and GM Russell Wood, and won gold at the US Nationals and the US Open. Founder of Ankeny Martial Arts and recipient of the Han Wong Martial Arts Heritage Award." },
    { name: "Master Ronald Laffin",             country: "ca", meta: "4th Dan · Educator", photo: "assets/img/13.jpg",
      bio: "Decades of Taekwondo across Atlantic Canada and Quebec. A Master of Education who now works in addiction counselling and mental health research, and author of Perseverance: The Best of the Best." },
    { name: "Master Patrick Perras",            country: "ca", meta: "6th Dan · Para Taekwondo", photo: "assets/img/12.jpg",
      bio: "30+ years with L’Equipe Taekwondo Plus. He adapts his teaching for students with autism and coordination disorders, and has taught and refereed since 1989 despite a serious back injury." },
    { name: "Master Harald Berg",               country: "no", meta: "6th Dan Kukkiwon · 25+ years", photo: "assets/img/9.jpg",
      bio: "Based at Toyen, with 16 gold medals, the Norwegian Cup Overall Championship and the 2025 Golden Spirit Award. He has led demo teams since 2005 and promotes Taekwondo on national TV and film." },
    { name: "Master Carlo G Fernandez",         country: "ph", meta: "6th Dan Jidokwan · 23+ years", photo: "assets/img/8.jpg",
      bio: "Gold medallist at the 2003 UV Olympics, now a respected coach in Region 7. His recent international online golds in poomsae and speed kicking show his skills are as sharp as ever." },
    { name: "Master Miles Varichak",            country: "us", meta: "7th Dan Chang Moo Kwan", photo: "assets/img/11.jpg",
      bio: "Founder of Lion’s Den Taekwondo, mentored by Grand Master Han Wong and Master Simon Rhee. A 2005 Chang Moo Kwan champion who hosts free community events and brings Taekwondo into local schools." },
    { name: "Grand Master Andreas Brinkmann",   country: "de", meta: "8th Dan · since 1980", photo: "assets/img/1.jpg",
      bio: "Training out of ETG Recklinghausen and a global Changmookwan ambassador. 2023 World Champion in Hard Style Forms with 12 international medals. His aim is to be better than yesterday." },
    { name: "Grand Master Andreas Knippenborg", country: "de", meta: "7th Dan · 40+ years", photo: "assets/img/2.jpg",
      bio: "Founder of Tao-Wulfen e.V. and a coach across Hapkido and Kali concepts, with second place at the 2010 Trexgames in Busan. Today he focuses on youth development and self defence." },
    { name: "Grand Master Hamid Nouri",         country: "by", meta: "9th Dan WT and ITF · 40+ years", photo: "assets/img/4.jpg",
      bio: "9th Dan in both WT and ITF, Vice President of World Chang Moo Kwan and National Director of the Taekwondo Hall of Fame. Holds an MSc in Physical Culture and Sports." },
    { name: "Master MD. Naim Ali",              country: "bd", meta: "Kukkiwon · 18+ years", photo: "assets/img/10.jpg",
      bio: "A gold medallist in Thailand and Bangladesh turned national referee and judge. He helped shape the curriculum at the Bangladesh Police Academy and now teaches PE across Rajshahi." },
    { name: "Grand Master Julie Ann Tregeagle", country: "us", meta: "Poomsae World Champion", photo: "assets/img/6.jpg",
      bio: "A cornerstone of the global Taekwondo community who uses her platform for outreach, education and empowerment in underserved communities." },
  ],

  achievers: [
    { name: "Master Miles Varichak",     country: "us", meta: "Lion’s Den Taekwondo", photo: "assets/img/11.jpg",
      bio: "33 years on the mats. When surgery and COVID struck, he moved his classes online and kept his students together. He sees Taekwondo as a tool for service." },
    { name: "Master Teresa Semmunegus",  country: "us", meta: "Grassroots Taekwondo", photo: "assets/img/14.jpg",
      bio: "Recognised for bringing Taekwondo to beginners, young people and communities who might never have stepped onto a mat." },
  ],

};
