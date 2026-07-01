import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Upload, X, File as FileIcon, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';

export function FileUpload() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const fileUploadMutation = trpc.files.upload.useMutation();
  const fileListQuery = trpc.files.list.useQuery();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        toast.error('File size must be less than 50MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a file');
      return;
    }

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = (e.target?.result as string).split(',')[1];
        
        await fileUploadMutation.mutateAsync({
          filename: selectedFile.name,
          mimeType: selectedFile.type,
          fileData: base64,
          description: description || undefined,
        });

        toast.success('File uploaded successfully');
        setSelectedFile(null);
        setDescription('');
        fileListQuery.refetch();
      };
      reader.readAsDataURL(selectedFile);
    } catch (error) {
      toast.error('Failed to upload file');
      console.error(error);
    }
  };

  const fileDeleteMutation = trpc.files.delete.useMutation();

  const handleDelete = async (fileId: number) => {
    try {
      await fileDeleteMutation.mutateAsync({ fileId });
      toast.success('File deleted');
      fileListQuery.refetch();
    } catch (error) {
      toast.error('Failed to delete file');
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card className="p-6 backdrop-blur-md bg-white/80 dark:bg-slate-900/80">
        <h3 className="text-lg font-semibold mb-4">Upload File</h3>
        
        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition">
            <input
              type="file"
              onChange={handleFileSelect}
              className="hidden"
              id="file-input"
            />
            <label htmlFor="file-input" className="cursor-pointer block">
              <Upload className="mx-auto mb-2 text-gray-400" size={32} />
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {selectedFile ? selectedFile.name : 'Click to select a file or drag and drop'}
              </p>
            </label>
          </div>

          {selectedFile && (
            <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 p-3 rounded">
              <div className="flex items-center gap-2">
                <FileIcon size={20} className="text-blue-500" />
                <div>
                  <p className="font-medium text-sm">{selectedFile.name}</p>
                  <p className="text-xs text-gray-500">
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedFile(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
          )}

          <input
            type="text"
            placeholder="Add a description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-slate-800 text-sm"
          />

          <Button
            onClick={handleUpload}
            disabled={!selectedFile || fileUploadMutation.isPending}
            className="w-full"
          >
            {fileUploadMutation.isPending ? (
              <>
                <Loader2 className="animate-spin mr-2" size={18} />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2" size={18} />
                Upload File
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Files List */}
      <Card className="p-6 backdrop-blur-md bg-white/80 dark:bg-slate-900/80">
        <h3 className="text-lg font-semibold mb-4">Your Files</h3>
        
        {fileListQuery.isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="animate-spin text-gray-400" size={32} />
          </div>
        ) : fileListQuery.data && fileListQuery.data.length > 0 ? (
          <div className="space-y-2">
            {fileListQuery.data.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <FileIcon size={20} className="text-blue-500 flex-shrink-0" />
                  <div className="min-w-0">
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline truncate block"
                    >
                      {file.filename}
                    </a>
                    {file.description && (
                      <p className="text-xs text-gray-500 truncate">{file.description}</p>
                    )}
                    <p className="text-xs text-gray-400">
                      {(file.fileSize / 1024).toFixed(2)} KB
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(file.id)}
                  className="ml-2 p-1 text-gray-400 hover:text-red-500 transition flex-shrink-0"
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-8">No files uploaded yet</p>
        )}
      </Card>
    </div>
  );
}
