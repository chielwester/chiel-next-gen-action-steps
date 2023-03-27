const uploadToImanage = async ({
  customerId,
  libraryId,
  folderId,
  filename,
  authToken,
  fileURL: { name: originalFilename, url: fileurl },
}) => {
  const resourceURL = `https://cloudimanage.com/work/api/v2/customers/${customerId}/libraries/${libraryId}/folders/${folderId}/documents`;

  const extension = originalFilename.split('.').pop();

  let response = await fetch(fileurl);

  let blob = await response.blob();

  let buffer = blob.buffer;

  const json = JSON.stringify({
    warnings_for_required_and_disabled_fields: true,
    doc_profile: {
      name: filename,
      extension,
    },
    user_trustees: [],
    group_trustees: [],
  });

  let request = {
    method: 'POST',
    headers: { 'X-Auth-Token': authToken },
    formData: [
      { key: 'profile', type: 'buffer', value: json },
      { key: 'file', type: 'buffer', value: buffer },
    ],
  };

  let imanageResponse = await fetch(resourceURL, request);

  return { result: imanageResponse };
};

export default uploadToImanage;
