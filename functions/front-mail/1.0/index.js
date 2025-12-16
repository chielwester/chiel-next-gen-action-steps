import _ from 'lodash';
import Liquid from '../../utils/liquid.min';

const getAttachmentFormData = async (
  attachmentsMap,
  attachmentsCol,
  attachmentsColProperty,
) => {
  const attach = [];

  for (let i = 0; i < attachmentsMap.length; i++) {
    const attachment = attachmentsMap[i];

    const fileUrl = attachment.value.url;
    const fileRequest = await fetch(fileUrl);
    const blob = await fileRequest.blob();

    const { buffer } = blob;

    attach.push({
      key: `attachments[${i}]`,
      type: 'buffer',
      value: buffer,
      fileName: attachment.key,
    });
  }

  if (attachmentsCol && attachmentsCol.data) {
    const prop = attachmentsColProperty[0].name;

    for (let i = 0; i < attachmentsCol.data.length; i++) {
      const attachment = attachmentsCol.data[i];

      const fileUrl = attachment[prop].url;
      const fileName = attachment[prop].name;

      const fileRequest = await fetch(fileUrl);
      const blob = await fileRequest.blob();

      const { buffer } = blob;

      attach.push({
        key: `attachments[${i}]`,
        type: 'buffer',
        value: buffer,
        fileName,
      });
    }
  }

  return attach;
};

const frontMail = async ({
  token,
  channel,
  body,
  variables,
  toEmail,
  cc,
  sender,
  bcc,
  subject,
  attachments,
  attachmentsCol,
  attachmentsColProperty,
}) => {
  const engine = new Liquid();
  engine.registerFilter('group', (collection, key) =>
    _.groupBy(collection, key),
  );

  const renderedBody = engine.parseAndRenderSync(
    body,
    variables.reduce((ctx, { key, value }) => {
      ctx[key] = value;
      return ctx;
    }, {}),
  );

  const options = {
    method: 'POST',
    headers: {
      accept: 'application/json',
      authorization: `Bearer ${token}`,
    },
  };

  const attach = await getAttachmentFormData(
    attachments,
    attachmentsCol,
    attachmentsColProperty,
  );

  const formData = [
    { key: 'options[archive]', value: 'true' },
    { key: 'to[0]', value: toEmail },
    { key: 'sender_name', value: sender },
    { key: 'subject', value: subject },
    { key: 'body', value: renderedBody },
  ].concat(attach);

  if (cc) {
    formData.push({ key: 'cc[0]', value: cc });
  }

  if (bcc) {
    formData.push({ key: 'bcc[0]', value: bcc });
  }
  options.formData = formData;

  await fetch(`https://api2.frontapp.com/channels/${channel}/messages`, options)
    .then((res) => res.json())
    .then((res) => console.log(res))
    .catch((err) => console.error(err));
};
export default frontMail;
