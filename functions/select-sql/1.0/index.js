const selectSql = async () => {
  console.log('EXECUTING');
  const result = await sql(
    {
      host: 'solutionsdemo.database.windows.net',
      port: 1433,
      user: 'chielwester',
      password: 'MEh1GrXwTBLf9LPCd1Xt',
      database: 'solutionsdemo',
      encrypt: 'true',
      options: {
        encrypt: 'true',
      },
    },
    { raw: 'SELECT * FROM Test', client: 'mssql', options: { encrypt: true } },
  );

  return {
    result,
  };
};

export default selectSql;
