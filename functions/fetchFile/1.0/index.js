const fetchFile = async ({
  customerId,
  libraryId,
  selectedModel: { name: modelName },
  propertyName,
  documentId,
}) => {
  const url = `https://cloudimanage.com/work/api/v2/customers/${customerId}/libraries/${libraryId}/documents/${documentId}/download?activity=export`;

  const reference = await storeFile(modelName, propertyName, url);

  return {
    result: reference,
  };
};

export default fetchFile;
