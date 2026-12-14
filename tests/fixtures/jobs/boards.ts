/**
 * Postings as four common systems send them. The companies are made up; the shapes were copied from
 * real replies in December 2026. `answer` is what a good model makes of the text.
 */
const empty = { company: '', title: '', location: '', employmentType: '', questions: [] };

export const boards = {
  greenhouse: {
    url: 'https://job-boards.greenhouse.io/peachtreevalley/jobs/8955474002',
    json: {
      absolute_url: 'https://job-boards.greenhouse.io/peachtreevalley/jobs/8955474002',
      id: 8955474002,
      title: 'Charge Nurse, Emergency Department',
      company_name: 'Peachtree Valley Medical Center',
      location: { name: 'Atlanta, Georgia' },
      language: 'en',
      content:
        '&lt;div class=&quot;content-intro&quot;&gt;&lt;p&gt;Peachtree Valley Medical Center has cared for Atlanta since 1951.&lt;/p&gt;&lt;/div&gt;&lt;h2&gt;What you will do&lt;/h2&gt;&lt;ul&gt;&lt;li&gt;Lead a team of 12 nurses on the night shift&lt;/li&gt;&lt;li&gt;Coordinate care with doctors &amp;amp; families&lt;/li&gt;&lt;/ul&gt;&lt;h2&gt;What you need&lt;/h2&gt;&lt;ul&gt;&lt;li&gt;Active Georgia RN license&lt;/li&gt;&lt;li&gt;At least 3 years in emergency care&lt;/li&gt;&lt;/ul&gt;&lt;h2&gt;Nice to have&lt;/h2&gt;&lt;ul&gt;&lt;li&gt;CEN certification&lt;/li&gt;&lt;/ul&gt;',
    },
    answer: {
      ...empty,
      responsibilities: [
        'Lead a team of 12 nurses on the night shift',
        'Coordinate care with doctors & families',
      ],
      requirementsMust: ['Active Georgia RN license', 'At least 3 years in emergency care'],
      requirementsNice: ['CEN certification'],
      keywords: ['emergency care', 'night shift', 'CEN'],
      language: 'en',
    },
    facts: {
      company: 'Peachtree Valley Medical Center',
      title: 'Charge Nurse, Emergency Department',
      location: 'Atlanta, Georgia',
      employmentType: '',
    },
  },
  lever: {
    url: 'https://jobs.lever.co/lanternfreight/ad208490-4052-4f91-a57e-433f2d1e484b',
    json: {
      id: 'ad208490-4052-4f91-a57e-433f2d1e484b',
      text: 'Backend Engineer',
      categories: { commitment: 'Full-time', location: 'Austin, TX', team: 'Platform' },
      description:
        '<div>Lantern Freight Systems moves goods for small businesses across Texas. You will join a team of six engineers.</div>',
      lists: [
        {
          text: 'You will',
          content: '<li>Design services in Go</li><li>Run them on Kubernetes</li>',
        },
        {
          text: 'You have',
          content: '<li>5+ years of backend work</li><li>Strong SQL</li>',
        },
      ],
      additional:
        '<div>Please tell us in your application: what system are you most proud of?</div>',
      workplaceType: 'hybrid',
    },
    answer: {
      ...empty,
      company: 'Lantern Freight Systems',
      responsibilities: ['Design services in Go', 'Run them on Kubernetes'],
      requirementsMust: ['5+ years of backend work', 'Strong SQL'],
      requirementsNice: [],
      keywords: ['Go', 'Kubernetes', 'SQL'],
      questions: ['what system are you most proud of?'],
      language: 'en',
    },
    facts: {
      company: 'Lantern Freight Systems',
      title: 'Backend Engineer',
      location: 'Austin, TX',
      employmentType: 'Full-time',
    },
  },
  ashby: {
    url: 'https://jobs.ashbyhq.com/colegio-mirador/7458d4e9-da2e-47bd-98cb-adfda43d42b2',
    json: {
      apiVersion: '1',
      jobs: [
        {
          id: '00000000-da2e-47bd-98cb-adfda43d42b2',
          title: 'Conserje',
          location: 'Toledo',
          employmentType: 'PartTime',
          descriptionHtml: '<p>Otra oferta.</p>',
        },
        {
          id: '7458d4e9-da2e-47bd-98cb-adfda43d42b2',
          title: 'Profesor o profesora de Matemáticas',
          location: 'Madrid',
          employmentType: 'FullTime',
          descriptionHtml:
            '<p style="min-height:1.5em">El Colegio Mirador busca una persona para dar clases de Matemáticas en secundaria durante el próximo curso.</p><p>Requisitos</p><ul><li><p>Máster en Formación del Profesorado</p></li><li><p>Nivel C1 de inglés</p></li></ul><p>Se valorará</p><ul><li><p>Experiencia con GeoGebra</p></li></ul>',
        },
      ],
    },
    answer: {
      ...empty,
      company: 'Colegio Mirador',
      responsibilities: ['dar clases de Matemáticas en secundaria'],
      requirementsMust: ['Máster en Formación del Profesorado', 'Nivel C1 de inglés'],
      requirementsNice: ['Experiencia con GeoGebra'],
      keywords: ['Matemáticas', 'GeoGebra'],
      language: 'es',
    },
    facts: {
      company: 'Colegio Mirador',
      title: 'Profesor o profesora de Matemáticas',
      location: 'Madrid',
      employmentType: 'FullTime',
    },
  },
  workday: {
    url: 'https://fjordlogistikk.wd3.myworkdayjobs.com/en-US/Careers/job/Oslo/Financial-Analyst_JR371684',
    json: {
      jobPostingInfo: {
        title: 'Financial Analyst',
        location: 'Oslo',
        timeType: 'Full time',
        jobReqId: 'JR371684',
        jobDescription:
          '<p style="text-align:left"><b>About the role</b></p><p>You prepare monthly reports for the management of Fjord Logistikk and explain them in plain words.</p><p><b>Requirements</b></p><ul><li><p>Degree in economics or finance</p></li><li><p>Very good knowledge of Excel</p></li></ul><p>Norwegian is a plus.</p>',
      },
      hiringOrganization: { name: 'Fjord Logistikk AS', url: '' },
      userAuthenticated: false,
    },
    answer: {
      ...empty,
      responsibilities: ['prepare monthly reports for the management of Fjord Logistikk'],
      requirementsMust: ['Degree in economics or finance', 'Very good knowledge of Excel'],
      requirementsNice: ['Norwegian is a plus'],
      keywords: ['Excel', 'monthly reports'],
      language: 'en',
    },
    facts: {
      company: 'Fjord Logistikk AS',
      title: 'Financial Analyst',
      location: 'Oslo',
      employmentType: 'Full time',
    },
  },
};
