import { camelCase } from 'lodash';

const camelCaseRecords = async ({ records }) => {
  const mappedRecords = records.map((record) =>
    Object.entries(record).reduce((curRecord, [key, value]) => {
      const newRecord = {
        ...curRecord,
        [camelCase(key)]: value,
      };
      return newRecord;
    }, {}),
  );

  return {
    response: mappedRecords,
  };
};

export default camelCaseRecords;
