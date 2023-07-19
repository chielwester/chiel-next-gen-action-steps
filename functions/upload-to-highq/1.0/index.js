const uploadToHighq = async ({
  folderId,
  filename,
  authToken,
  fileURL: { name: originalFilename, url: fileurl },
}) => {
  const resourceURL = `https://integrationbeta.highq.com/integrationbeta/api/1/files/content?parentfolderid=${folderId}&overrideduplicate=false`;

  const response = await fetch(fileurl);

  const blob = await response.blob();

  const { buffer } = blob;

  const request = {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authToken}`,
      Accept: 'application/json',
    },
    formData: [
      { key: 'filename', value: filename },
      {
        key: 'file',
        type: 'buffer',
        value: buffer,
        fileName: originalFilename,
      },
    ],
  };

  const highqResponse = await fetch(resourceURL, request);
  const responseJSON = await highqResponse.json();

  return { result: responseJSON.fileid };
};

export default uploadToHighq;
