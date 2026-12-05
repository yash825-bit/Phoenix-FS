package phoenixfs.server.repository;

import phoenixfs.server.entity.FileEntity;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface FileRepository extends JpaRepository<FileEntity, String> {
	List<FileMetadata> findAllBy();
}
