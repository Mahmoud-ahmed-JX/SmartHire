using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Common
{
    public class PagedResult<T>
    {
        public List<T> Items { get; set; } = new();
        public int PageNumber { get; set; }
        public int PageSize { get; set; }
        public int TotalCount { get; set; }
        public int TotalPages => (int)Math.Ceiling((double)TotalCount / PageSize);
        public bool HasNext => PageNumber < TotalPages;
        public bool HasPrev => PageNumber > 1;
        public static PagedResult<T> Create(IEnumerable<T> items, int total, int page, int size) =>
            new() { Items = items.ToList(), TotalCount = total, PageNumber = page, PageSize = size };
    }
}
