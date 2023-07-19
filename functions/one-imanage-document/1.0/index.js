import { camelCase } from 'lodash';

const mapRecord = (record, select) => {
  const mappedRecord = Object.entries(record).reduce(
    (curRecord, [key, value]) => {
      const newRecord = {
        ...curRecord,
        [camelCase(key)]: value,
      };
      return newRecord;
    },
    { folderId: record.id, documentId: record.id },
  );

  select.forEach((selectedProperty) => {
    if (!mappedRecord[selectedProperty]) {
      mappedRecord[selectedProperty] = null;
    }
  });

  return mappedRecord;
};

const getIdCondition = (params) => {
  let id;

  if (params.conditions.length > 0) {
    params.conditions.forEach((condition) => {
      if (condition.operator === 'and') {
        condition.filters.forEach((filterCondition) => {
          if (
            filterCondition.field === 'id' ||
            filterCondition.field === 'documentId'
          ) {
            id = filterCondition.value;
          }

          if (filterCondition.operator === 'and') {
            filterCondition.filters.forEach((subFilterCondition) => {
              if (
                subFilterCondition.field === 'id' ||
                subFilterCondition.field === 'documentId'
              ) {
                id = subFilterCondition.value;
              }
            });
          }
        });
      }

      if (condition.field === 'id' || condition.field === 'documentId') {
        id = condition.value;
      }
    });
  }

  return id;
};

const oneImanageDocument = async ({
  params,
  customerId,
  authToken,
  libraryId,
}) => {
  const id = getIdCondition(params);

  if (!id) {
    return null;
  }

  const requestUrl = `https://cloudimanage.com/api/v2/customers/${customerId}/libraries/${libraryId}/documents/${id}`;

  const documentResponse = await fetch(requestUrl, {
    headers: {
      'X-Auth-Token': authToken,
    },
  });

  const documentData = await documentResponse.json();

  const record = mapRecord(documentData.data, params.select);

  return {
    response: record,
  };
};

export default oneImanageDocument;
