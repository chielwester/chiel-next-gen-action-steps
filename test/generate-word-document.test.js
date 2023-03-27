test('generateWordDocument 1.0', async () => {
  const output = await $app['generateWordDocument 1.0']({
    model: { name: 'Document' },
    property: [{ name: 'document' }],
    templateUrl: { url: 'https://example.com/word.docx' },
    fileName: 'test',
    variables: [],
  });
  assert(output, { result: 'ExampleFileReference1234' });
});
