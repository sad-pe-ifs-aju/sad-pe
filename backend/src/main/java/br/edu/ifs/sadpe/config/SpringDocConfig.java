package br.edu.ifs.sadpe.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SpringDocConfig {
  // URL DO SWAGGER http://localhost:8080/swagger-ui/index.html
  @Bean
  public OpenAPI customOpenAPI() {
    return new OpenAPI()
        .info(new Info()
            .title("SAD-PE — Sistema de Apoio à Decisão para Permanência e Êxito")
            .description("API do projeto do IFS Campus Aracaju para monitorar riscos de evasão, acompanhar planos de cuidado e analisar indicadores de permanência estudantil.")
            .version("0.0.1"));
  }
}
