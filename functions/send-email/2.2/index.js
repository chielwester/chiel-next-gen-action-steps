import groupBy from 'lodash';
import Liquid from './liquid.min';

const sendEmail = async ({
  senderEmail,
  senderName,
  toEmail,
  toName,
  cc,
  bcc,
  subject,
  bodyContent,
  templateName,
  variables,
  attachments,
  replyTo,
}) => {
  const templateRequest = await fetch(
    `https://forrester-wave-demo-2023-dev-feature.bettywebblocks.com/template?template_name=${templateName}`,
  );
  const body = await templateRequest.text();

  const smtpCredentials = {
    host: 'smtp.flowmailer.net',
    port: 587,
    username: 'SN0QMhLT405ty4J',
    password: 'RBgvG2ZBI8LwYI1',
    secure: false,
  };
  const engine = new Liquid();
  engine.registerFilter('group', (collection, key) => groupBy(collection, key));

  const contentToBr = `{{ bodyContent | newline_to_br}}`;
  const contentToRender = engine.parseAndRenderSync(contentToBr, {
    bodyContent,
  });

  const renderedBody = engine.parseAndRenderSync(
    contentToRender,
    variables.reduce((ctx, { key, value }) => {
      ctx[key] = value;
      return ctx;
    }, {}),
  );

  const bodyToSend = engine.parseAndRenderSync(body, {
    body: renderedBody,
  });

  const variableMap = variables.reduce((previousValue, currentValue) => {
    previousValue[currentValue.key] = currentValue.value;
    return previousValue;
  }, {});

  const mail = {
    sender: {
      from: senderName ? `"${senderName}" ${senderEmail}` : senderEmail,
      name: senderName,
      replyTo,
    },
    recipient: {
      to: toName ? `"${toName}" ${toEmail}` : toEmail,
      cc,
      bcc,
    },
    subject,
    body: bodyToSend,
    attachments: attachments.map(({ key, value }) => {
      return { filename: key, path: value && value.url ? value.url : value };
    }),
  };

  const sentMail = await smtp(smtpCredentials, mail);

  return {
    result: sentMail,
  };
};

export default sendEmail;
