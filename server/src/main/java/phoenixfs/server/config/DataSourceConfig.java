package phoenixfs.server.config;

import javax.sql.DataSource;
import org.postgresql.ds.PGSimpleDataSource;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import com.zaxxer.hikari.HikariDataSource;

@Configuration
public class DataSourceConfig {

    @Bean
    public DataSource dataSource() {
        PGSimpleDataSource pgDataSource = new PGSimpleDataSource();
        pgDataSource.setServerNames(new String[]{"localhost", "localhost", "localhost"});
        pgDataSource.setPortNumbers(new int[]{5432, 5433, 5434});
        pgDataSource.setDatabaseName("phoenixfs_db");
        pgDataSource.setUser("postgres");
        pgDataSource.setPassword("password123");
        pgDataSource.setTargetServerType("primary");
        pgDataSource.setConnectTimeout(3);

        HikariDataSource hikari = new HikariDataSource();
        hikari.setDataSource(pgDataSource);
        hikari.setMaximumPoolSize(10);
        hikari.setConnectionTimeout(3000);
        hikari.setMaxLifetime(60000);
        return hikari;
    }
}