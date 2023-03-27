const getOnePlaceholderRecord = async ({ name, params }) => {
  const prefixlessName = `${name.replace('one', '').toLowerCase()}s`;
  let id;

  if (params.conditions.length > 0) {
    params.conditions.forEach((condition) => {
      if (condition.operator === 'and') {
        condition.filters.forEach((filterCondition) => {
          if (filterCondition.field === 'id') {
            id = filterCondition.value;
          }

          if (filterCondition.operator === 'and') {
            filterCondition.filters.forEach((subFilterCondition) => {
              if (subFilterCondition.field === 'id') {
                id = subFilterCondition.value;
              }
            });
          }
        });
      }

      if (condition.field === 'id') {
        id = condition.value;
      }
    });
  }
  console.log('id', id);
  console.log('prefixname', prefixlessName);
  const responseObject = await fetch(
    `https://jsonplaceholder.typicode.com/${prefixlessName}/${id}`,
  );
  const response = await responseObject.json();
  return {
    response,
  };
};

export default getOnePlaceholderRecord;
