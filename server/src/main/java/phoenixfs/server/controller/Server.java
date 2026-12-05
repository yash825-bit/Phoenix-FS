package phoenixfs.server.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import phoenixfs.server.entity.FileEntity;
import phoenixfs.server.repository.FileMetadata;
import phoenixfs.server.service.FileService;

@RestController
@RequestMapping("/api/file")
@CrossOrigin(origins = "http://localhost:4200")
public class Server {
	@Autowired
	private FileService fileService;
	
	@GetMapping()
	public ResponseEntity<List<FileMetadata>> getAllFiles() {
        return ResponseEntity.ok(fileService.getAllFiles());
    }
	
	@GetMapping("/download/{name}")
    public ResponseEntity<byte[]> downloadFile(@PathVariable String name) {
        FileEntity fileEntity = fileService.getFile(name);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(fileEntity.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileEntity.getName() + "\"")
                .body(fileEntity.getData());
    }
    
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Object> uploadFile(@RequestParam("file") MultipartFile file) {
        try {
            FileEntity savedFile = fileService.uploadFile(file);
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "name", savedFile.getName(),
                    "message", "File uploaded successfully"
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Could not upload file: " + e.getMessage()));
        }
    }
    
    @DeleteMapping("/{name}")
    public ResponseEntity<Object> deleteFile(@PathVariable String name) {
        fileService.deleteFile(name);
        return ResponseEntity.ok(Map.of("message", "File deleted successfully"));
    }
}
