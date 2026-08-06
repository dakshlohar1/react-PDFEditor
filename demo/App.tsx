import React, { useState } from 'react';
import { ChakraProvider, Box, Button, Flex, Heading } from '@chakra-ui/react';
import { PDFEditor, PDFEditorProvider, PDFViewerFile } from '../src';

export function App() {
  const [file, setFile] = useState<PDFViewerFile>(
    'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf',
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  return (
    <ChakraProvider>
      <PDFEditorProvider>
        <Flex direction="column" h="100vh" w="100vw">
          <Flex
            bg="white"
            px={6}
            py={2.5}
            align="center"
            justify="space-between"
            borderBottom="1px solid"
            borderColor="gray.200"
            zIndex={10}
            boxShadow="sm"
          >
            <Heading size="md" color="gray.700" fontWeight="600">
              React PDF Editor
            </Heading>
            <Button
              as="label"
              htmlFor="pdf-upload"
              colorScheme="blue"
              size="sm"
              cursor="pointer"
              fontWeight="500"
            >
              Open PDF File
              <input
                id="pdf-upload"
                type="file"
                accept="application/pdf"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
            </Button>
          </Flex>
          <Box flex="1" pos="relative" overflow="hidden">
            <PDFEditor file={file} height="calc(100vh - 53px)" shouldClearCanvasOnFileChange={true} />
          </Box>
        </Flex>
      </PDFEditorProvider>
    </ChakraProvider>
  );
}

export default App;
