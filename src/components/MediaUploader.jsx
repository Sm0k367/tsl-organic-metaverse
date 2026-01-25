import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

const MediaUploader = ({ onMediaUpload }) => {
  const onDrop = useCallback(acceptedFiles => {
    onMediaUpload(acceptedFiles[0]);
  }, [onMediaUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  return (
    <div {...getRootProps()} style={dropzoneStyle}>
      <input {...getInputProps()} />
      {
        isDragActive ?
          <p>Drop the files here ...</p> :
          <p>Drag 'n' drop some files here, or click to select files</p>
      }
    </div>
  );
};

const dropzoneStyle = {
  border: '2px dashed #cccccc',
  borderRadius: '4px',
  padding: '20px',
  textAlign: 'center',
  cursor: 'pointer'
};

export default MediaUploader;
