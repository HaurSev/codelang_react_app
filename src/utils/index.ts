import type { LanguageColor, LanguageColors } from '../types';

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 1) {
    return 'Just now';
  } else if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  } else if (diffInHours < 168) {
    const days = Math.floor(diffInHours / 24);
    return `${days}d ago`;
  }
  
  return date.toLocaleDateString();
};

export const formatDateDetailed = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getLanguageColor = (language: string): LanguageColor => {
  const colors: LanguageColors = {
    typescript: 'primary',
    javascript: 'warning',
    python: 'success',
    java: 'error',
    csharp: 'info',
    cpp: 'secondary',
    c: 'default',
    rust: 'warning',
    go: 'info',
    php: 'primary',
    ruby: 'error',
    swift: 'success',
    kotlin: 'info',
    html: 'warning',
    css: 'info',
    sql: 'secondary',
    shell: 'default',
    powershell: 'primary',
    bash: 'default'
  };
  
  return colors[language.toLowerCase()] || 'default';
};
