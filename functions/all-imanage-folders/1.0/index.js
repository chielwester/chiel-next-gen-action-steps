import { camelCase } from 'lodash';

const mapRecord = (record) =>
  Object.entries(record).reduce(
    (curRecord, [key, value]) => {
      const newRecord = {
        ...curRecord,

        [camelCase(key)]: value,
      };
      return newRecord;
    },
    { folderId: record.id },
  );

const getNameCondition = (params) => {
  let name;

  if (params.conditions.length > 0) {
    params.conditions.forEach((condition) => {
      if (condition.operator === 'and') {
        condition.filters.forEach((filterCondition) => {
          if (filterCondition.field === 'name') {
            name = filterCondition.value;
          }

          if (filterCondition.operator === 'and') {
            filterCondition.filters.forEach((subFilterCondition) => {
              if (subFilterCondition.field === 'name') {
                name = subFilterCondition.value;
              }
            });
          }
        });
      }

      if (condition.field === 'name') {
        name = condition.value;
      }
    });
  }

  return name;
};

const allImanageFolders = async ({ params, customerId, authToken }) => {
  const { take, skip } = params;

  const name = getNameCondition(params);

  const requestUrl = `https://cloudimanage.com/api/v2/customers/${customerId}/folders?limit=${take}&offset=${skip}&total=true${
    name ? `&name=*${name}*` : ''
  }`;

  const folderResponse = await fetch(requestUrl, {
    headers: {
      'X-Auth-Token': authToken,
    },
  });

  const folderData = await folderResponse.json();

  return {
    response: {
      results: folderData.data.map((record) => mapRecord(record)),
      totalCount: folderData.total_count,
    },
  };
};

export default allImanageFolders;
