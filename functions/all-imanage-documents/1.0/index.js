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

const getFolderCondition = (params) => {
  let folder;

  if (params.conditions.length > 0) {
    params.conditions.forEach((condition) => {
      if (condition.operator === 'and') {
        condition.filters.forEach((filterCondition) => {
          if (filterCondition.field === 'folderId') {
            folder = filterCondition.value;
          }

          if (filterCondition.operator === 'and') {
            filterCondition.filters.forEach((subFilterCondition) => {
              if (subFilterCondition.field === 'folderId') {
                folder = subFilterCondition.value;
              }
            });
          }
        });
      }

      if (condition.field === 'folderId') {
        folder = condition.value;
      }
    });
  }

  return folder;
};

const allImanageDocuments = async ({
  params,
  customerId,
  authToken,
  libraryId,
}) => {
  const { take, skip } = params;

  const name = getNameCondition(params);

  const folder = getFolderCondition(params);

  const requestUrl = `https://cloudimanage.com/api/v2/customers/${customerId}/libraries/${libraryId}${
    folder ? `/folders/${folder}/documents` : '/documents'
  }?limit=${take}&offset=${skip}&total=true${name ? `&name=*${name}*` : ''}`;
  console.log('requesturl', requestUrl);
  const folderResponse = await fetch(requestUrl, {
    headers: {
      'X-Auth-Token': authToken,
    },
  });

  const folderData = await folderResponse.json();

  const records = folder ? folderData.data : folderData.data.results;
  // console.log('folderdata', folderData);
  return {
    response: {
      results: records.map((record) => mapRecord(record, params.select)),
      totalCount: folderData.total_count,
    },
  };
};

export default allImanageDocuments;
