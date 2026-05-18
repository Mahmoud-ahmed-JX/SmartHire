using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Assessments
{
    public record ConvertDraftsDto(List<Guid> SelectedDraftIds);
}
