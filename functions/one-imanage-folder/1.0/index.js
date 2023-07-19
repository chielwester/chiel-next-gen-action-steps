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

const getIdCondition = (params) => {
  let id;

  if (params.conditions.length > 0) {
    params.conditions.forEach((condition) => {
      if (condition.operator === 'and') {
        condition.filters.forEach((filterCondition) => {
          if (
            filterCondition.field === 'id' ||
            filterCondition.field === 'folderId'
          ) {
            id = filterCondition.value;
          }

          if (filterCondition.operator === 'and') {
            filterCondition.filters.forEach((subFilterCondition) => {
              if (
                subFilterCondition.field === 'id' ||
                subFilterCondition.field === 'folderId'
              ) {
                id = subFilterCondition.value;
              }
            });
          }
        });
      }

      if (condition.field === 'id' || condition.field === 'folderId') {
        id = condition.value;
      }
    });
  }

  return id;
};

const oneImanageFolder = async ({
  params,
  customerId,
  authToken,
  libraryId,
}) => {
  const id = getIdCondition(params);

  if (!id) {
    return null;
  }

  const requestUrl = `https://cloudimanage.com/api/v2/customers/${customerId}/libraries/${libraryId}/folders/${id}`;
  const folderResponse = await fetch(requestUrl, {
    headers: {
      'X-Auth-Token': authToken,
    },
  });

  const folderData = await folderResponse.json();
  const record = mapRecord(folderData.data);

  return {
    response: record,
  };
};

export default oneImanageFolder;
