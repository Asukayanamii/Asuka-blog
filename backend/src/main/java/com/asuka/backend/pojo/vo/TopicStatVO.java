package com.asuka.backend.pojo.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "专题统计VO")
public class TopicStatVO {
    @Schema(description = "专题ID")
    private Integer id;

    @Schema(description = "专题名称")
    private String topicName;

    @Schema(description = "专题描述")
    private String description;

    @Schema(description = "该专题下的文章数量")
    private Long articleCount;
}
