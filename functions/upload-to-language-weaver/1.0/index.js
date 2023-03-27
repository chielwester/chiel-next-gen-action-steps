const uploadToLanguageWeaver = async ({
  authToken,
  fileURL: { name: originalFilename, url: fileurl },
}) => {
  // const extension = originalFilename.split('.').pop();
  console.log('FILE URL:', fileurl);
  let response = await fetch(fileurl);

  let blob = await response.blob();

  let buffer = blob.buffer;

  let request = {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authToken}`,
      Host: 'api.languageweaver.com',
    },
    formData: [
      { key: 'sourceLanguageId', value: 'eng' },
      { key: 'targetLanguageId', value: 'ger' },
      { key: 'model', value: 'generic' },
      { key: 'submissionType', value: 'FILE' },
      { key: 'inputFormat', value: 'PDF' },
      {
        key: 'input',
        type: 'buffer',
        value: buffer,
        fileName: originalFilename,
      },
    ],
  };

  let lwResponse = await fetch(
    'https://api.languageweaver.com/v4/mt/translations/async',
    request,
  );

  const resultJson = await lwResponse.text();
  return {
    result: resultJson,
  };
};

export default uploadToLanguageWeaver;
