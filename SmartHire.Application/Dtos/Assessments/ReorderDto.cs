namespace SmartHire.Application.Dtos.Assessments;

public record ReorderDto(
    List<Guid> OrderedIds
);
