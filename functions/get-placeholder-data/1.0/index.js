const getPlaceholderData = async ({ name, params }) => {
  const prefixlessName = `${name.replace('all', '').toLowerCase()}s`;
  console.log('PREFIX ', prefixlessName);
  const responseObject = await fetch(
    `https://jsonplaceholder.typicode.com/${prefixlessName}`,
  );
  const response = await responseObject.json();
  return {
    response: {
      results: response,
      totalCount: response.length,
    },
  };
};

export default getPlaceholderData;
