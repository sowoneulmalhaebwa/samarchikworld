// The Kotlin service also reads this JSON array. Portrait IDs start at 1.
const peers = [
  {"id":1,"name":"Yui Tanaka","flag":"🇯🇵","country":"Japan","school":"Waseda University","language":"Japanese","topics":["Design","Technology","Food"],"fields":["computing","business"],"hello":"Konnichiwa! What’s a favorite spot on your campus?"},
  {"id":2,"name":"Lucas Silva","flag":"🇧🇷","country":"Brazil","school":"University of São Paulo","language":"Portuguese","topics":["Music","Technology","Travel"],"fields":["computing","science"],"hello":"Oi! Which Thai song should I listen to first?"},
  {"id":3,"name":"Minji Park","flag":"🇰🇷","country":"South Korea","school":"Yonsei University","language":"Korean","topics":["Design","Music","Travel"],"fields":["business","computing"],"hello":"Annyeong! What’s student life like in Thailand?"},
  {"id":4,"name":"Noah Davis","flag":"🇬🇧","country":"United Kingdom","school":"University of Leeds","language":"English","topics":["Sports","Food","Nature"],"fields":["science","business"],"hello":"Hi! What would you order at the campus canteen?"},
  {"id":5,"name":"Emma Laurent","flag":"🇫🇷","country":"France","school":"Université de Lille","language":"French","topics":["Food","Art","Nature"],"fields":["science","business"],"hello":"Salut! What’s your favorite weekend escape?"},
  {"id":6,"name":"Arjun Rao","flag":"🇮🇳","country":"India","school":"University of Delhi","language":"Hindi","topics":["Sports","Technology","Art"],"fields":["computing","science"],"hello":"Namaste! What project are you working on?"},
  {"id":7,"name":"Alya Putri","flag":"🇮🇩","country":"Indonesia","school":"Universitas Indonesia","language":"Indonesian","topics":["Nature","Travel","Food"],"fields":["business","science"],"hello":"Halo! What’s one Thai phrase everyone should know?"},
  {"id":8,"name":"Ben Weber","flag":"🇩🇪","country":"Germany","school":"University of Bonn","language":"German","topics":["Music","Art","Sports"],"fields":["science","computing"],"hello":"Hallo! Do you belong to any student clubs?"}
];

const muScience = 'https://science.mahidol.ac.th/undergraduate_programs.php/undergraduate_programs.php';
const muic = 'https://muic.mahidol.ac.th/en/programs/science/overview/';
const tbs = 'https://tbs.tu.ac.th/en/undergraduate-degree-thai-programs/';
const campuses = [
  {
    name:'Mahidol University', domain:'student.mahidol.ac.th',
    programs:[
      ['Computer Science','MUIC','International','computing',muic],
      ['Environmental Science','MUIC','International','science',muic],
      ['Biology','Faculty of Science','Thai','science',muScience],
      ['Chemistry','Faculty of Science','Thai','science',muScience]
    ],
    resources:[
      ['MUIC clubs & activities','https://muic.mahidol.ac.th/en/student-life/clubs-activities/page/16/'],
      ['MUIC online learning resources','https://muic.mahidol.ac.th/en/student/academic-resources/keep-teaching-learning/keep-learning/online-learning-resources']
    ],
    activities:[['Language café','Salaya · Student lounge','Practice a greeting with a visiting student in a small conversation circle.'],['Campus photo walk','Salaya · Library entrance','Join the photography group for a walk and share your favorite view with a partner abroad.']]
  },
  {
    name:'Thammasat University',domain:'dome.tu.ac.th',
    programs:[
      ['Business Administration','BBA','International','business','https://tu.ac.th/en/academic/programs/?group=undergrad'],
      ['Economics','B.E.','International','business','https://www.be.econ.tu.ac.th/be-thammasat/'],
      ['Accounting','TBS','Thai','business',tbs],
      ['Business Administration','TBS','Thai','business',tbs]
    ],
    resources:[
      ['TBS exchange activities','https://inter.tbs.tu.ac.th/index.php/student-activities/'],
      ['International student resources','https://oia.tu.ac.th/facilities-resources/'],
      ['B.E. student IT support','https://www.be.econ.tu.ac.th/it-physical-supports/']
    ],
    activities:[['Buddy meetup','Tha Prachan · Riverside','Meet exchange students for a bilingual riverside walk.'],['Social enterprise lab','Rangsit · Student center','Pitch a campus waste reduction idea to a small international team.']]
  }
];
const subjects = {
  computing:['Human–Computer Interaction','Data Visualization','Software Engineering'],
  business:['International Marketing','Business Analytics','Global Markets'],
  science:['Environmental Systems','Scientific Data Analysis','Research Methods']
};
