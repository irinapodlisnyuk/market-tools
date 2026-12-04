import React, { useEffect } from 'react';

interface PageMetaProps {
  title: string;
  children: React.ReactNode;
}

export const PageMeta: React.FC<PageMetaProps> = ({ title, children }) => {
  useEffect(() => {
    document.title = title;
  }, [title]);

  return <>{children}</>;
};