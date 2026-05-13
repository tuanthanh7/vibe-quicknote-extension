export const extractTags = (text: string): string[] => {
  const regex = /#[\w\u00C0-\u024F\u1E00-\u1EFF]+/g;
  const matches = text.match(regex);
  return matches ? matches.map(tag => tag.toLowerCase()) : [];
};

export const detectType = (text: string): 'text' | 'link' | 'image' => {
  if (text.startsWith('data:image/') || text.startsWith('blob:')) {
    return 'image';
  }
  
  // Basic URL regex
  const urlRegex = /^(https?:\/\/[^\s]+)/;
  if (urlRegex.test(text.trim())) {
    return 'link';
  }

  return 'text';
};
