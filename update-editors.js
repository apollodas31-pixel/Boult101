import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const componentsDir = path.join(__dirname, 'src', 'components', 'resume');
const files = fs.readdirSync(componentsDir).filter(file => file.endsWith('.tsx'));

files.forEach(file => {
  const filePath = path.join(componentsDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Check if the file uses ReactQuill
  if (content.includes('import ReactQuill from')) {
    console.log(`Updating ${file}...`);
    
    // Replace imports
    content = content.replace(
      /import ReactQuill from ['"]react-quill['"];(\r?\n)?import ['"]react-quill\/dist\/quill\.snow\.css['"];/g,
      `import RichTextEditor from '../ui/rich-text-editor';`
    );
    
    // Replace ReactQuill component with RichTextEditor
    content = content.replace(
      /<ReactQuill\s+value={([^}]+)}\s+onChange={([^}]+)}(\s+modules={[^}]+})?(\s+formats={[^}]+})?(\s+theme="snow")?\s+placeholder="([^"]+)"\s+className="([^"]+)"\s*\/>/g,
      '<RichTextEditor value={$1} onChange={$2} placeholder="$6" className="$7" />'
    );
    
    // Remove ReactQuill CSS styles
    content = content.replace(
      /\/\* Style the editor to match other form fields \*\/[\s\S]*?\.description-editor \.ql-toolbar button\.ql-active \.ql-fill \{[\s\S]*?\}/g,
      '.description-editor { background-color: #F9FAFB !important; }'
    );
    
    fs.writeFileSync(filePath, content);
    console.log(`Updated ${file}`);
  }
});

console.log('All files updated!'); 