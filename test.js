const fetch = require('node-fetch');
const FormData = require('form-data');
const fs = require('fs');

const fileUrl =
  'https://assets.bettyblocks.com/b5e1a8e56-4babebc3de314e2da0ac33e657407769/6/2023schipperkozijnenjeugdtoernooi.pdf?AWSAccessKeyId=61XM9PFGUO3CQ7RZ14C9&Expires=1676992070&Signature=CwAr5mVDoylFqA49MEFRtLVpKkY%3D';

fetch(fileUrl).then((resp) => {
  // console.log('RESP', resp);
  resp.blob().then((blob) => {
    // console.log('BLOB', blob);
    // console.log('ARRAY', blob.arrayBuffer());

    const f = fs.readFileSync('./test.pdf');
    console.log('F', f);

    const authToken =
      'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IlJUbEZSVGMxTnpCRE9EbEdSRFl5TVRsRk1rUTNPRGhEUWtSRFFUTXhSRVUxTlVVME1EUXhRUSJ9.eyJpc3MiOiJodHRwczovL3NkbC1wcm9kLmV1LmF1dGgwLmNvbS8iLCJzdWIiOiI5aU5qZ0lLZExhd0UzeUdDR1NpQ0RYbHE0ZnFyVmttb0BjbGllbnRzIiwiYXVkIjoiaHR0cHM6Ly9hcGkuc2RsLmNvbSIsImlhdCI6MTY3Njk4MzQyOSwiZXhwIjoxNjc3MDY5ODI5LCJhenAiOiI5aU5qZ0lLZExhd0UzeUdDR1NpQ0RYbHE0ZnFyVmttbyIsInNjb3BlIjoiQmVHbG9iYWwiLCJndHkiOiJjbGllbnQtY3JlZGVudGlhbHMifQ.qKCVCMll1kBUOtj4CL4b-1ZGcLn1fhGZNODQGFbhdtYDQkCH-Qh50GT7mvptMLNcS62TMS_JhqiFH8dyyQ7JdM2BUyGTBtFMPA9IUrPGtqXMpX78WCoyqfAoEFvIwHaNcEmsPIzBwoHXJcvErscq0was-_vcE55xoGKW7q9GBlZwxgU-TZ1UcdEX4rSFr8L2eiU2iwZQvs76avZ4uVBzPLSPks94mByE_EdcRJsBTw4PzHwMF-ElAH1J9V1-hPwgG-Bt0DY2vPrcykyd75p1ololQNUBeqP7FBXku3XmEWHTOQko7Ip4Ox4V_W7b0pZHAbA_gmW55iUvR8A5k82Kzg';

    var formdata = new FormData();
    blob.arrayBuffer().then((buffer) => {
      formdata.append('input', Buffer.from(buffer), 'test.pdf');
      formdata.append('sourceLanguageId', 'eng');
      formdata.append('targetLanguageId', 'ger');
      formdata.append('model', 'generic');
      formdata.append('submissionType', 'FILE');
      formdata.append('inputFormat', 'PDF');

      // console.log('formdata', formdata);

      const request = {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`,
          Host: 'api.languageweaver.com',
        },
        body: formdata,
      };

      fetch(
        'https://api.languageweaver.com/v4/mt/translations/async',
        request,
      ).then((re) => {
        console.log('GOT RESP', re);
        re.text().then((t) => console.log('TEXT', t));
      });
    });
  });
});
