import {game,clueTurn} from '../../lib/rules.mjs';
const bank=[
  [
    "Lionel Messi",
    "Inter Miami",
    "Paris Saint-Germain",
    "Barcelona",
    "Joined PSG in 2021",
    "Argentina"
  ],
  [
    "Cristiano Ronaldo",
    "Al Nassr",
    "Juventus",
    "Real Madrid",
    "Manchester United",
    "Sporting CP"
  ],
  [
    "Thierry Henry",
    "New York Red Bulls",
    "Barcelona",
    "Arsenal (including a later loan)",
    "Juventus",
    "Monaco"
  ],
  [
    "Pelé",
    "Santos",
    "New York Cosmos",
    "Brazil",
    "Won the 1958 World Cup",
    "Three World Cup titles"
  ],
  [
    "Diego Maradona",
    "Argentinos Juniors",
    "Boca Juniors",
    "Barcelona",
    "Napoli",
    "Argentina’s 1986 World Cup captain"
  ],
  [
    "Johan Cruyff",
    "Ajax",
    "Barcelona",
    "Los Angeles Aztecs",
    "Feyenoord",
    "Netherlands"
  ],
  [
    "Zinedine Zidane",
    "Cannes",
    "Bordeaux",
    "Juventus",
    "Real Madrid",
    "Scored twice in the 1998 World Cup final"
  ],
  [
    "Ronaldo Nazário",
    "Cruzeiro",
    "PSV",
    "Barcelona",
    "Inter Milan",
    "Brazil’s top scorer in the 2002 World Cup"
  ],
  [
    "Ronaldinho",
    "Grêmio",
    "Paris Saint-Germain",
    "Barcelona",
    "AC Milan",
    "2005 Ballon d’Or"
  ],
  [
    "David Beckham",
    "Manchester United",
    "Real Madrid",
    "LA Galaxy",
    "Two loans to AC Milan",
    "Ended his career at PSG"
  ],
  [
    "Neymar",
    "Santos",
    "Barcelona",
    "Paris Saint-Germain",
    "Al Hilal",
    "Brazil"
  ],
  [
    "Kylian Mbappé",
    "Monaco",
    "Paris Saint-Germain",
    "Real Madrid",
    "France",
    "Scored a hat-trick in the 2022 World Cup final"
  ],
  [
    "Erling Haaland",
    "Bryne",
    "Molde",
    "Red Bull Salzburg",
    "Borussia Dortmund",
    "Manchester City"
  ],
  [
    "Mohamed Salah",
    "Al Mokawloon",
    "Basel",
    "Chelsea",
    "Roma",
    "Liverpool"
  ],
  [
    "Luka Modrić",
    "Dinamo Zagreb",
    "Tottenham Hotspur",
    "Real Madrid",
    "Croatia",
    "2018 Ballon d’Or"
  ],
  [
    "Andrés Iniesta",
    "Barcelona",
    "Vissel Kobe",
    "Emirates Club",
    "Spain",
    "Scored in the 2010 World Cup final"
  ],
  [
    "Xavi Hernández",
    "Barcelona",
    "Al Sadd",
    "Spain",
    "Midfielder",
    "Managed Barcelona after retirement"
  ],
  [
    "Sergio Ramos",
    "Sevilla",
    "Real Madrid",
    "Paris Saint-Germain",
    "Returned to Sevilla",
    "Spain"
  ],
  [
    "Manuel Neuer",
    "Schalke 04",
    "Bayern Munich",
    "Germany",
    "Goalkeeper",
    "2014 World Cup Golden Glove"
  ],
  [
    "Gianluigi Buffon",
    "Parma",
    "Juventus",
    "Paris Saint-Germain",
    "Returned to Parma",
    "Italy"
  ],
  [
    "Zlatan Ibrahimović",
    "Malmö FF",
    "Ajax",
    "Juventus",
    "Paris Saint-Germain",
    "Sweden"
  ],
  [
    "Luis Suárez",
    "Nacional",
    "Groningen",
    "Ajax",
    "Liverpool",
    "Barcelona"
  ],
  [
    "Robert Lewandowski",
    "Znicz Pruszków",
    "Lech Poznań",
    "Borussia Dortmund",
    "Bayern Munich",
    "Barcelona"
  ],
  [
    "Wayne Rooney",
    "Everton",
    "Manchester United",
    "Everton return",
    "D.C. United",
    "Derby County"
  ],
  [
    "Didier Drogba",
    "Le Mans",
    "Guingamp",
    "Marseille",
    "Chelsea",
    "Ivory Coast"
  ],
  [
    "George Best",
    "Manchester United",
    "Fulham",
    "Los Angeles Aztecs",
    "Hibernian",
    "Northern Ireland"
  ],
  [
    "Franz Beckenbauer",
    "Bayern Munich",
    "New York Cosmos",
    "Hamburger SV",
    "West Germany",
    "Nicknamed Der Kaiser"
  ],
  [
    "Virgil van Dijk",
    "Groningen",
    "Celtic",
    "Southampton",
    "Liverpool",
    "Netherlands"
  ]
];
const plain=value=>String(value??'').normalize('NFD').replace(/\p{Diacritic}/gu,'');
const aliases={'Ronaldo Nazário':['Ronaldo','R9'],'Zinedine Zidane':['Zizou'],'Pelé':['Edson Arantes do Nascimento'],'Virgil van Dijk':['Van Dijk']};
export default game('Club Career','Trivia & Discovery','Name the footballer from their senior club history.','',bank,
  (p,s)=>({type:'clue',prompt:'Which footballer is this?',clues:p.slice(1,s.stage+2),options:bank.map(row=>row[0]).sort()}),
  (p,s,a)=>{
    const answers=[p[0],p[0].split(' ').at(-1),...(aliases[p[0]]??[])].map(plain);
    if(p[0]==='Cristiano Ronaldo')answers.splice(1,1);
    clueTurn({answers,reveal:p[0]+' · '+p.slice(1).join(' → ')},s,{...a,value:plain(a.value)});
  });
