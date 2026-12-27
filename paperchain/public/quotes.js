// Shared by the page and the morning notification, so both show the same quote.
// To add one: find the person and add ['the quote', 'where it is from'].
// A third item is who said it, when that is not the group's name. Leave it '' for a saying with no name.
globalThis.QUOTES = [
  {id:"pep", name:"Pep talks", quotes:[
    ["Starting is the hardest part.", "", ""],
    ["Getting there is the hardest part.", "", ""],
    ["Put your shoes on. That's step one.", "", ""],
    ["You never regret the thing you finally did.", "", ""],
    ["Just show up. The rest will follow.", "", ""],
    ["Ten minutes is better than zero minutes.", "", ""],
    ["Just do the first step. Then the next one.", "", ""],
    ["You don't have to feel like it. You just have to start.", "", ""],
    ["Done is better than perfect.", "", ""],
    ["The first five minutes are the worst five minutes.", "", ""],
    ["Future you is going to be so happy you did this.", "", ""],
    ["Motivation gets you started. Habit keeps you going.", "", ""],
    ["One day or day one. You decide.", "", ""],
    ["You've survived every hard day so far.", "", ""],
    ["Slow progress is still progress.", "", ""],
    ["You don't need a perfect plan. You need a first step.", "", ""],
    ["Bad days still count.", "", ""],
    ["One good choice can turn the whole day around.", "", ""],
    ["Don't break the chain today.", "", ""],
    ["A little every day beats a lot once in a while.", "", ""],
    ["It's supposed to be hard. That's why it works.", "", ""],
    ["Keep the promises you make to yourself.", "", ""],
    ["Do it tired. Do it anyway.", "", ""],
    ["You can do hard things.", "", ""],
    ["The best time to start was yesterday. The next best time is now.", "", ""],
    ["Start messy. Fix it later.", "", ""],
    ["It gets easier, but you have to keep going.", "", ""],
    ["You didn't come this far to only come this far.", "", ""],
    ["Small steps every day.", "", ""],
    ["Discipline is doing it when you don't want to.", "", ""],
    ["Five more minutes. You've got this.", "", ""],
    ["Do it for how you'll feel after.", "", ""],
    ["If it was easy, everyone would do it.", "", ""],
    ["You're closer than you were yesterday.", "", ""],
    ["Missed a day? Start again today.", "", ""],
    ["Once you start, you'll be glad you did.", "", ""],
    ["Be proud of how far you've come.", "", ""],
    ["Your only competition is who you were yesterday.", "", ""],
    ["Rest if you need to. Just don't quit.", "", ""],
    ["Good things take time. Keep going.", "", ""],
    ["Believe you can and act like it.", "", ""]]},
  {id:"drake", name:"Drake", quotes:[
    ["These things take time.", ""],
    ["If 2026 wasn't your year, I want you to exercise patience and discipline.", "Video message, December 2026"],
    ["Don't drown yourself in any negativity, doubt. Don't dull your light.", "Video message, December 2026"],
    ["Through patience, through discipline, your year will come.", "Video message, December 2026"],
    ["So I'm praying that 2027 is your year.", "Video message, December 2026"],
    ["Sometimes it's the journey that teaches you a lot about your destination.", ""],
    ["I'm always going to work like I have something to prove.", ""],
    ["Go into this next year with an open heart and an open mind.", ""],
    ["I worked as hard as I possibly could have. That's perfection.", ""],
    ["Don't close yourself off.", ""],
    ["You already won.", ""],
    ["I am still growing and still learning.", ""],
    ["I followed through on my vision.", ""],
    ["I'm not confrontational, but if someone challenges, I'm not going to back down.", ""],
    ["I am motivated by success.", ""]]},
  {id:"beyonce", name:"Beyoncé", quotes:[
    ["Your self-worth is determined by you.", "GQ"],
    ["I'm not bossy. I'm the boss.", "2014"],
    ["If you work hard, whatever you want, it will come to you.", "Essence, 2011"],
    ["I can break the rules that need to be broken.", "Harper's Bazaar, 2021"],
    ["Vision and intention weren't enough; I had to put in the work.", "Harper's Bazaar, 2021"]]},
  {id:"madonna", name:"Madonna", quotes:[
    ["In life there is no real safety except for self-belief.", "Billboard Women in Music, 2016"],
    ["Your resistance made me stronger, made me push harder.", "Billboard Women in Music, 2016"]]},
  {id:"snoop", name:"Snoop Dogg", quotes:[
    ["I want to thank me for believing in me.", ""],
    ["I want to thank me for never quitting.", ""],
    ["I want to thank me for doing all this hard work.", ""],
    ["I want to thank me for just being me at all times.", ""],
    ["You gotta put that work in.", ""]]},
  {id:"screen", name:"Movies", quotes:[
    ["What, like it's hard?", "", "Elle Woods, Legally Blonde"],
    ["Just keep swimming.", "", "Dory, Finding Nemo"],
    ["I never look back, darling! It distracts from the now.", "", "Edna Mode, The Incredibles"],
    ["Do or do not. There is no try.", "", "Yoda, Star Wars"],
    ["The brave may not live forever but the cautious do not live at all.", "", "The Princess Diaries"],
    ["Make your lives extraordinary.", "", "Mr. Keating, Dead Poets Society"],
    ["It's how hard you can get hit and keep moving forward.", "", "Rocky Balboa"],
    ["What we do in life echoes in eternity.", "", "Maximus, Gladiator"],
    ["Why do we fall? So we can learn to pick ourselves back up.", "", "Batman Begins"]]},
  {id:"kardashians", name:"The Kardashians", quotes:[
    ["You're doing amazing, sweetie.", "", "Kris Jenner"],
    ["If somebody says no, you're asking the wrong person.", "", "Kris Jenner"],
    ["Start small so you don't get discouraged and give up.", "", "Khloé Kardashian"],
    ["It is about being who you are. If they can't accept it, too bad.", "", "Kylie Jenner"],
    ["Get up every day with appreciation and love.", "", "Kris Jenner"]]},
  {id:"rock", name:"The Rock", quotes:[
    ["Wake up determined. Go to bed satisfied. And somewhere in between eat a cookie.", ""],
    ["Be humble. Be hungry. And always be the hardest worker in the room.", ""],
    ["You don't need directions, just point yourself to the top and go.", ""],
    ["Blood, sweat and respect. First two you give, last one you earn.", ""],
    ["Success isn't always about greatness. It's about consistency.", ""],
    ["With drive and a bit of talent, you can move mountains.", ""],
    ["The single most powerful thing I can be is to be myself.", ""],
    ["Don't be afraid to be ambitious about your goals.", ""],
    ["There is no substitute for hard work.", ""]]},
  {id:"lasso", name:"Ted Lasso", quotes:[
    ["Be a goldfish.", ""],
    ["Don't sell yourself short. If anything, sell yourself tall and get it altered later.", ""],
    ["The harder you work, the luckier you get.", ""],
    ["I believe in belief.", ""]]},
  {id:"rupaul", name:"RuPaul", quotes:[
    ["If you can't love yourself, how in the hell you gonna love somebody else?", ""],
    ["When the going gets tough, the tough reinvent themselves.", ""],
    ["Don't take it too seriously. That's when the party begins.", ""]]},
  {id:"sabrina", name:"Sabrina Carpenter", quotes:[
    ["Confidence is the most beautiful thing you can possess.", ""]]},
  {id:"harry", name:"Harry Styles", quotes:[
    ["Treat people with kindness.", ""]]},
  {id:"timothee", name:"Timothée Chalamet", quotes:[
    ["I'm really in pursuit of greatness.", ""],
    ["I want to be one of the greats.", ""]]},
  {id:"tina", name:"Tina Fey", quotes:[
    ["Confidence is 10 percent hard work and 90 percent delusion.", ""],
    ["Do your thing and don't care if they like it.", ""]]},
  {id:"amy", name:"Amy Poehler", quotes:[
    ["I believe great people do things before they are ready.", ""],
    ["Let go of what you will never have.", ""]]},
  {id:"mindy", name:"Mindy Kaling", quotes:[
    ["Sometimes you just have to put on lip gloss and pretend to be psyched.", ""]]},
  {id:"lizzo", name:"Lizzo", quotes:[
    ["Never ever let someone stop you or shame you from being yourself.", ""],
    ["Glad I never gave up.", ""]]},
  {id:"ariana", name:"Ariana Grande", quotes:[
    ["Be happy with being you.", ""],
    ["Love your flaws. Own your quirks.", ""]]},
  {id:"miley", name:"Miley Cyrus", quotes:[
    ["When you are authentically yourself, no one can be you.", ""]]},
  {id:"nicki", name:"Nicki Minaj", quotes:[
    ["I can't stop working, because it's bigger than work to me.", ""]]},
  {id:"churchill", name:"Winston Churchill", quotes:[
    ["This is the lesson: never give in.", "Harrow School, 1941"]]},
  {id:"jayz", name:"Jay-Z", quotes:[
    ["I personally don't believe anybody could stop me.", "The Breakfast Club"]]},
  {id:"jobs", name:"Steve Jobs", quotes:[
    ["The only way to do great work is to love what you do.", "Stanford, 2005"],
    ["Your time is limited, so don't waste it living someone else's life.", "Stanford, 2005"],
    ["Stay hungry. Stay foolish.", "Stanford, 2005"],
    ["If you haven't found it yet, keep looking. Don't settle.", "Stanford, 2005"]]},
  {id:"adele", name:"Adele", quotes:[
    ["I have guts and I'm not afraid of anyone.", "Vogue, 2012"],
    ["There's only one of you.", "SiriusXM, 2015"],
    ["The key is to first of all be happy with yourself.", "60 Minutes, 2012"],
    ["Life is so much easier when you don't hoard your past.", "i-D, 2015"]]},
  {id:"rihanna", name:"Rihanna", quotes:[
    ["Aim for the stars. Don't aim for me. Aim beyond me.", "Vogue, 2024"]]},
  {id:"gaga", name:"Lady Gaga", quotes:[
    ["If you have a dream, fight for it.", "Oscars, 2019"],
    ["It's not about winning, but what it's about is not giving up.", "Oscars, 2019"],
    ["It's about how many times you stand up.", "Oscars, 2019"]]},
  {id:"zendaya", name:"Zendaya", quotes:[
    ["I think my number one responsibility is just growing day by day.", "FASHION, 2018"],
    ["Everyone goes at their own speed.", "Nylon, 2015"]]},
  {id:"selena", name:"Selena Gomez", quotes:[
    ["If you are broken, you do not have to stay broken.", "American Music Awards, 2016"]]},
  {id:"dolly", name:"Dolly Parton", quotes:[
    ["Find out who you are and do it on purpose.", "Twitter, 2015"],
    ["If you don't like the road you're walking, start paving another one!", "Twitter, 2014"],
    ["Don't get so busy making a living that you forget to make a life.", "Widely quoted"],
    ["You'll never do a whole lot unless you're brave enough to try.", "Widely quoted"],
    ["Don't ever sacrifice who you are.", "TODAY.com"]]},
  {id:"kobe", name:"Kobe Bryant", quotes:[
    ["What I'm doing right now, I'm chasing perfection.", "Hard to the Hoop, 2000"],
    ["You could say I dared people to be their best selves.", "The Mamba Mentality, 2018"],
    ["You have to keep moving. You have to keep going.", "Kobe Bryant Basketball Academy"]]},
  {id:"lebron", name:"LeBron James", quotes:[
    ["Nothing is given. Everything is earned. You work for what you have.", "Sports Illustrated, 2014"]]},
  {id:"simone", name:"Simone Biles", quotes:[
    ["I'm not the next Usain Bolt or Michael Phelps. I'm the first Simone Biles.", "Rio Olympics, 2016"],
    ["You make your own luck. You make it in training.", "HuffPost, 2016"],
    ["I take things one step at a time.", "Widely quoted"]]},
  {id:"denzel", name:"Denzel Washington", quotes:[
    ["Every failed experiment is one step closer to success.", "University of Pennsylvania, 2011"],
    ["Never be discouraged, never hold back, give everything you've got.", "University of Pennsylvania, 2011"],
    ["I want to fall forward.", "University of Pennsylvania, 2011"],
    ["If you don't fail, you're not even trying.", "University of Pennsylvania, 2011"],
    ["Dreams without goals remain dreams.", "Talk, 2014"],
    ["Don't confuse movement with progress.", "Dillard University, 2015"],
    ["Don't just aspire to make a living, aspire to make a difference.", "Dillard University, 2015"],
    ["You pray for rain, you gotta deal with the mud too.", "Toxic Fame, 1996"]]},
  {id:"shonda", name:"Shonda Rhimes", quotes:[
    ["Ditch the dream and be a doer, not a dreamer.", "Dartmouth, 2014"],
    ["Do something until you can do something else.", "Dartmouth, 2014"],
    ["Dreams do not come true just because you dream them.", "Dartmouth, 2014"],
    ["It's hard work that makes things happen.", "Dartmouth, 2014"]]},
  {id:"meryl", name:"Meryl Streep", quotes:[
    ["If I choose challenging work, it'll pay me back with interest.", "Vassar, 1983"],
    ["Don't give up or give in.", "Time Out, 2015"],
    ["Integrate what you believe into every single area of your life.", "Vassar, 1983"],
    ["It takes grit, and it takes grace.", "Speech, 2016"]]},
  {id:"oprah", name:"Oprah Winfrey", quotes:[
    ["What I know for sure is you become what you believe.", "The Path Made Clear, 2019"],
    ["You are responsible for your life and when you get that, everything changes.", "The Oprah Winfrey Show, 2011"],
    ["You are your possibilities.", "O Magazine, 2007"],
    ["Small steps lead to big accomplishments.", "Colorado College, 2019"]]},
  {id:"serena", name:"Serena Williams", quotes:[
    ["I'm the greatest that I can be.", "Glamour, 2016"],
    ["Don't live in the past, live in the present.", "TED, 2017"],
    ["The only reason I am who I am is because of my losses.", "TED, 2017"],
    ["You get up, you make it better, you try again.", "Widely quoted"],
    ["I just never give up. I fight to the end.", "Widely quoted"]]},
  {id:"michelle", name:"Michelle Obama", quotes:[
    ["Don't ever be afraid to ask for help.", "King College Prep, Chicago, 2015"],
    ["Be focused. Be determined. Be hopeful. Be empowered.", "Reach Higher, 2017"],
    ["You can't make decisions based on fear and the possibility of what might happen.", "The Light We Carry, 2022"]]},
  {id:"taylor", name:"Taylor Swift", quotes:[
    ["Whatever they decided I couldn't do is exactly what I did.", "Woman of the Decade speech"],
    ["Never be ashamed of trying. Effortlessness is a myth.", "NYU, 2022"]]},
  {id:"jordan", name:"Michael Jordan", quotes:[
    ["I can accept failure, everyone fails at something. But I can't accept not trying.", "I Can't Accept Not Trying, 1994"],
    ["Excellence isn't a one-week or one-year ideal. It's a constant.", "Driven from Within, 2005"]]}
];
// day: whole days since 1 Jan 2020. people: ids picked, empty for random. mine: her own [{t, w}].
globalThis.pickQuote = (day, people, mine) => {
  people = Array.isArray(people) ? people : []; mine = Array.isArray(mine) ? mine : [];
  const own = mine.map(m => ({text:String(m.t), who:String(m.w || 'Me')}));
  const all = [...QUOTES.map(p => ({id:p.id, q:[...p.quotes.map(q => ({text:q[0].replace(/'/g, '\u2019'), who:q[2] ?? p.name})), ...own.filter(o => o.who === p.name)]})),
    {id:'mine', q:own.filter(o => !QUOTES.some(p => p.name === o.who))}];
  let pool = all.filter(p => p.q.length && (!people.length || people.includes(p.id)));
  if (!pool.length) pool = all.filter(p => p.q.length);
  // Spread each person evenly through the list, so the mix stays varied from start to end.
  const list = pool.flatMap((p, k) => p.q.map((q, i) => [(i + (k * .618 % 1)) / p.q.length, q])).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return list[((day % list.length) + list.length) % list.length];
};
// Shown and sent when someone reaches a streak goal.
globalThis.PRAISE = [
  'You said you would, and then you did.',
  'Nobody handed you this. You showed up for it.',
  'You are someone who keeps promises to yourself.',
  'Remember this the next time you doubt yourself.',
  'Small days, stacked up. That is how big things get built.',
  'You did it on the easy days and the hard ones.',
  'Be proud. You earned every single link.',
  'This is what strong looks like.'
];
