import React, { useEffect, useState } from 'react';
import api from '../../services/api';

type AuthenticatedImageProps = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src?: string | null;
  fallback?: React.ReactNode;
};

const AuthenticatedImage: React.FC<AuthenticatedImageProps> = ({ src, fallback = null, ...imageProps }) => {
  const [displaySrc, setDisplaySrc] = useState<string>();
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl: string | undefined;

    setDisplaySrc(undefined);
    setHasError(false);
    if (!src) return () => { active = false; };

    if (/^https?:\/\//i.test(src)) {
      setDisplaySrc(src);
      return () => { active = false; };
    }

    const imagePath = src.startsWith('/') ? src : `/${src}`;
    api.get<Blob>(imagePath, { responseType: 'blob' })
      .then(({ data }) => {
        objectUrl = URL.createObjectURL(data);
        if (active) setDisplaySrc(objectUrl);
        else URL.revokeObjectURL(objectUrl);
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error('Unable to load uploaded image', error);
        setHasError(true);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  if (!displaySrc || hasError) return <>{fallback}</>;

  return (
    <img
      {...imageProps}
      src={displaySrc}
      onError={(event) => {
        setHasError(true);
        imageProps.onError?.(event);
      }}
    />
  );
};

export default AuthenticatedImage;
