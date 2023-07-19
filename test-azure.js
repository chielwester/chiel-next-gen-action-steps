const knex = require('knex');

const connection = knex({
  client: 'mssql',
  connection: {
    host: 'solutionsdemo.database.windows.net',
    port: 1433,
    user: 'chielwester',
    password: 'MEh1GrXwTBLf9LPCd1Xt',
    database: 'solutionsdemo',
    options: undefined,
  },
});

connection.raw('SELECT * FROM Test').then((result) => {
  console.log('RESULT: ', result);
});
