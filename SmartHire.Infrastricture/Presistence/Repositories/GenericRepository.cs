using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions.Repositories;
using SmartHire.Domain.Common;
using SmartHire.Infrastricture.Presistence;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Infrastructure.Presistence.Repositories
{
    public class GenericRepository<T> : IGenericRepository<T> where T : BaseEntity
    {
        protected readonly SmartHireDbContext _ctx;
        protected readonly DbSet<T> _set;
        public GenericRepository(SmartHireDbContext ctx) { _ctx = ctx; _set = ctx.Set<T>(); }
        public IQueryable<T> Query(bool track = false) =>
        track ? _set : _set.AsNoTracking();
        public async Task<T?> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        await _set.FindAsync(new object[] { id }, ct);
        public async Task AddAsync(T entity, CancellationToken ct = default) =>
        await _set.AddAsync(entity, ct);
        public void Update(T entity) => _set.Update(entity);
        public void Remove(T entity) => _set.Remove(entity);
        public async Task<bool> ExistsAsync(Guid id, CancellationToken ct = default) =>
        await _set.AnyAsync(x => x.Id == id, ct);
    }
}
