package phoenixfs.server.entity;

import java.util.Arrays;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "file")
public class FileEntity {
	@Id
	private String name;
	private String contentType;
	
	@Column(name = "data", columnDefinition = "BYTEA")
    private byte[] data;
	
	public FileEntity() {
	}

	public FileEntity(String name, String contentType, byte[] data) {
		super();
		this.name = name;
		this.contentType = contentType;
		this.data = data;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getContentType() {
		return contentType;
	}

	public void setContentType(String contentType) {
		this.contentType = contentType;
	}

	public byte[] getData() {
		return data;
	}

	public void setData(byte[] data) {
		this.data = data;
	}

	@Override
	public String toString() {
		return "FileEntity [name=" + name + ", contentType=" + contentType + ", data=" + Arrays.toString(data) + "]";
	}
}
