package phoenixfs.server.service;

import java.io.IOException;
import java.util.List;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import phoenixfs.server.entity.FileEntity;
import phoenixfs.server.repository.FileMetadata;
import phoenixfs.server.repository.FileRepository;

@Service
public class FileService {
	private final FileRepository fileRepository;
	
	public FileService(FileRepository fileRepository) {
        this.fileRepository = fileRepository;
    }
	
	public List<FileMetadata> getAllFiles() {
        return fileRepository.findAllBy();
    }
	
	public FileEntity getFile(String name) {
        return fileRepository.findById(name)
                .orElseThrow(() -> new RuntimeException("File not found with name: " + name));
    }

    public FileEntity uploadFile(MultipartFile file) throws IOException {
        String fileName = StringUtils.cleanPath(Objects.requireNonNull(file.getOriginalFilename()));
        
        if(fileRepository.existsById(fileName)) {
            throw new RuntimeException("File alrady exists with name: " + fileName);
        }
        
        FileEntity fileEntity = new FileEntity(
                fileName,
                file.getContentType(),
                file.getBytes()
        );
        return fileRepository.save(fileEntity);
    }

    public void deleteFile(String name) {
        if (!fileRepository.existsById(name)) {
            throw new RuntimeException("File not found with name: " + name);
        }
        fileRepository.deleteById(name);
    }
}
