const fs = require('fs');
const path = require('path');

const MOCK_DIR = path.resolve(__dirname, '../../database/mock-data');

function getFilePath(filename) {
  return path.join(MOCK_DIR, filename);
}

function readMockFile(filename) {
  try {
    const filePath = getFilePath(filename);
    if (!fs.existsSync(filePath)) {
      return [];
    }
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading mock file ${filename}:`, error);
    return [];
  }
}

function writeMockFile(filename, data) {
  try {
    const filePath = getFilePath(filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error(`Error writing mock file ${filename}:`, error);
    return false;
  }
}

module.exports = {
  readMockFile,
  writeMockFile
};
